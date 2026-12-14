import type { z } from 'zod'
import type {
  esquemaPartidaIniciada,
  esquemaPasoPartida,
  esquemaPreguntaJuego,
  esquemaRespuestaVerificada,
  esquemaResultadoPartida,
} from '@/lib/validacion'

export interface Categoria {
  id: string
  nombre: string
  slug: string
  grupo: string
}

export interface Pregunta {
  id: string
  categoria_id: string | null
  pregunta: string
  opciones: string[]
  respuesta_correcta: number
  dificultad: number
}

// Versión que viaja al navegador DURANTE el juego: nunca incluye la
// respuesta correcta, para que no se pueda ver antes de responder.
export type PreguntaJuego = z.infer<typeof esquemaPreguntaJuego>

// La partida vive en el servidor: estas son sus respuestas a cada paso.
// Los tipos salen de los esquemas de lib/validacion.ts.
export type ResultadoPartida = z.infer<typeof esquemaResultadoPartida>
export type PasoPartida = z.infer<typeof esquemaPasoPartida>
export type PartidaIniciada = z.infer<typeof esquemaPartidaIniciada>
export type RespuestaVerificada = z.infer<typeof esquemaRespuestaVerificada>

export interface PerfilRanking {
  usuario_id: string
  nombre_usuario: string
  mejor_puntaje: number
  partidas_jugadas: number
}
