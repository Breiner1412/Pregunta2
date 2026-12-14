import 'server-only'
import { z } from 'zod'
import { env } from '@/lib/env'

// Cliente mínimo de la API de Gemini con salida JSON estructurada.

// Tiempo máximo de espera a Gemini. Así una llamada colgada no deja la
// petición (ni el lock de la categoría) abiertos indefinidamente.
export const TIMEOUT_IA_MS = 45_000
const MAX_TOKENS_SALIDA = 8192

// Lo que devuelve la API: el texto del primer candidato y por qué terminó
// de generar (STOP es lo normal; MAX_TOKENS significa que se cortó).
const esquemaRespuestaGemini = z.object({
  candidates: z
    .array(
      z.object({
        content: z.object({ parts: z.array(z.object({ text: z.string() })).min(1) }),
        finishReason: z.string().optional(),
      })
    )
    .min(1),
})

const MENSAJES_FIN_ANORMAL: Record<string, string> = {
  MAX_TOKENS: 'La respuesta de la IA se cortó por largo; pide menos preguntas',
  SAFETY: 'La IA bloqueó la respuesta por sus filtros de seguridad',
  RECITATION: 'La IA bloqueó la respuesta por parecerse a contenido existente',
}

export type ResultadoGemini =
  | { ok: true; texto: string }
  // mensaje es apto para mostrar al admin; el detalle queda en el log.
  | { ok: false; status: number; mensaje: string }

function falla(status: number, mensaje: string): ResultadoGemini {
  return { ok: false, status, mensaje }
}

async function llamarApi(prompt: string, schema: object): Promise<Response> {
  const { GEMINI_MODEL, GEMINI_API_KEY } = env()
  return fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
    {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': GEMINI_API_KEY },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          responseSchema: schema,
          maxOutputTokens: MAX_TOKENS_SALIDA,
        },
      }),
      signal: AbortSignal.timeout(TIMEOUT_IA_MS),
    }
  )
}

// Envía el prompt y devuelve el texto JSON generado. El detalle de los
// errores se registra en el servidor y no se envía al navegador (puede
// incluir datos del proyecto de Google).
export async function generarJson(prompt: string, schema: object): Promise<ResultadoGemini> {
  let respuesta: Response
  try {
    respuesta = await llamarApi(prompt, schema)
  } catch (error) {
    if (error instanceof DOMException && error.name === 'TimeoutError') {
      console.error(`[gemini] no respondió en ${TIMEOUT_IA_MS} ms`)
      return falla(504, 'La IA tardó demasiado en responder, intenta de nuevo')
    }
    // DNS, conexión rechazada, TLS...: sin este log la falla quedaba invisible.
    console.error('[gemini] no se pudo contactar', error)
    return falla(502, 'No se pudo contactar a la IA')
  }

  if (!respuesta.ok) {
    console.error('[gemini] respondió', respuesta.status, await respuesta.text())
    return falla(
      502,
      respuesta.status === 429
        ? 'Se agotó la cuota de la API de Gemini, intenta más tarde'
        : 'Error de la IA'
    )
  }

  const datos: unknown = await respuesta.json().catch(() => null)
  const parseado = esquemaRespuestaGemini.safeParse(datos)
  if (!parseado.success) {
    console.error('[gemini] respuesta inesperada', JSON.stringify(datos))
    return falla(502, 'La IA no devolvió contenido')
  }

  const candidato = parseado.data.candidates[0]
  const finAnormal = candidato.finishReason && MENSAJES_FIN_ANORMAL[candidato.finishReason]
  if (finAnormal) {
    console.error('[gemini] terminó con', candidato.finishReason)
    return falla(502, finAnormal)
  }

  return { ok: true, texto: candidato.content.parts[0].text }
}
