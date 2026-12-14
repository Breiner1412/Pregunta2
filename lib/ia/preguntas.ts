import { z } from 'zod'
import { esquemaContenidoPregunta } from '@/lib/validacion'

// El texto de la IA es un JSON con un lote de preguntas; cada una se valida
// por separado para descartar solo las malas y no todo el lote.
const esquemaLoteGenerado = z.object({ preguntas: z.array(z.unknown()) })

export type PreguntaGenerada = z.infer<typeof esquemaContenidoPregunta>

export interface PreguntasExtraidas {
  generadas: number
  validas: PreguntaGenerada[]
}

// Devuelve las preguntas válidas del texto JSON de la IA, o null si el
// texto no es un lote reconocible.
export function extraerPreguntas(textoJson: string): PreguntasExtraidas | null {
  let datos: unknown
  try {
    datos = JSON.parse(textoJson)
  } catch {
    return null
  }
  const lote = esquemaLoteGenerado.safeParse(datos)
  if (!lote.success) return null

  const validas = lote.data.preguntas.flatMap((p) => {
    const resultado = esquemaContenidoPregunta.safeParse(p)
    return resultado.success ? [resultado.data] : []
  })
  return { generadas: lote.data.preguntas.length, validas }
}
