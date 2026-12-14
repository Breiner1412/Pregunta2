import { z } from 'zod'

// Esquemas de lo que entra desde el navegador y desde la base. Todo lo
// externo se valida aquí antes de usarse.

export const CANTIDAD_OPCIONES = 4

export const esquemaUuid = z.uuid()

// Las opciones de una pregunta se guardan como jsonb: siempre 4 textos.
export const esquemaOpciones = z.array(z.string()).length(CANTIDAD_OPCIONES)

export const esquemaIniciarPartida = z.object({
  // null = modo Mezclado.
  categoria_id: esquemaUuid.nullable().default(null),
})

export const esquemaSiguientePregunta = z.object({
  partida_id: esquemaUuid,
})

export const esquemaResponderPregunta = z.object({
  partida_id: esquemaUuid,
  pregunta_id: esquemaUuid,
  // null = se acabó el tiempo sin responder.
  respuesta_dada: z
    .int()
    .min(0)
    .max(CANTIDAD_OPCIONES - 1)
    .nullable()
    .default(null),
})

export const MAX_PREGUNTAS_POR_GENERACION = 25

export const esquemaGenerarPreguntas = z.object({
  categoria_id: esquemaUuid,
  cantidad: z.int().min(1).max(MAX_PREGUNTAS_POR_GENERACION).default(10),
  // Sin dificultad = repartidas entre los 5 niveles.
  dificultad: z.int().min(1).max(5).optional(),
})

// Contenido de una pregunta escrita por la IA o corregida por un admin.
// Cuatro opciones distintas: con dos iguales la pregunta es ambigua.
export const esquemaContenidoPregunta = z.object({
  pregunta: z.string().trim().min(1).max(300),
  opciones: z
    .array(z.string().trim().min(1).max(150))
    .length(CANTIDAD_OPCIONES)
    .refine(
      (opciones) =>
        new Set(opciones.map((o) => o.toLocaleLowerCase('es'))).size === opciones.length,
      'opciones repetidas'
    ),
  respuesta_correcta: z
    .int()
    .min(0)
    .max(CANTIDAD_OPCIONES - 1),
  dificultad: z.int().min(1).max(5),
})

// Aprobar una pregunta, opcionalmente corrigiéndola antes (cuerpo vacío =
// aprobarla tal cual).
export const esquemaAprobarPregunta = esquemaContenidoPregunta.partial()

// --- Respuestas de la partida (jsonb que arman las funciones SQL) ---
// Se validan en el servidor al salir de la base y en el navegador al
// llegar, para no depender de un cast si la forma cambia.

export const esquemaPreguntaJuego = z.object({
  id: esquemaUuid,
  categoria_id: esquemaUuid.nullable(),
  pregunta: z.string(),
  opciones: esquemaOpciones,
  dificultad: z.int(),
})

export const esquemaResultadoPartida = z.object({
  correctas: z.int(),
  puntaje: z.int(),
  total_respondidas: z.int(),
})

export const esquemaPasoPartida = z.discriminatedUnion('terminada', [
  z.object({
    terminada: z.literal(false),
    pregunta: esquemaPreguntaJuego,
    numero: z.int(),
    vidas: z.int(),
    puntaje: z.int(),
  }),
  z.object({ terminada: z.literal(true), resultado: esquemaResultadoPartida }),
])

export const esquemaPartidaIniciada = z.intersection(
  esquemaPasoPartida,
  z.object({ partida_id: esquemaUuid })
)

export const esquemaRespuestaVerificada = z.object({
  correcta: z.boolean(),
  respuesta_correcta: z.int(),
  vidas: z.int(),
  puntaje: z.int(),
  terminada: z.boolean(),
  resultado: esquemaResultadoPartida.nullable(),
})

// Lee el cuerpo JSON y lo valida contra `esquema`. Devuelve null si no es
// JSON o no cumple el esquema.
export async function leerCuerpoValidado<T extends z.ZodType>(
  request: Request,
  esquema: T
): Promise<z.infer<T> | null> {
  let cuerpo: unknown
  try {
    cuerpo = await request.json()
  } catch {
    return null
  }
  const resultado = esquema.safeParse(cuerpo)
  return resultado.success ? resultado.data : null
}
