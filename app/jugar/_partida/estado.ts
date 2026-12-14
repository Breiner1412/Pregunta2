import { VIDAS_INICIALES } from '@/lib/reglas'
import type {
  PasoPartida,
  PreguntaJuego,
  RespuestaVerificada,
  ResultadoPartida,
} from '@/types/game'

// Estado de la pantalla de juego. La partida real vive en el servidor: esto
// solo refleja lo que él responde. Es un reducer puro (sin fetch ni reloj)
// para poder probar cada transición por separado.

export type Fase = 'seleccion' | 'sin-preguntas' | 'jugando' | 'resultado'
export type MotivoFin = 'vidas' | 'preguntas'

export interface Revelacion {
  // null = se acabó el tiempo sin responder.
  elegida: number | null
  correcta: number
  acerto: boolean
  puntosGanados: number
}

export interface EstadoPartida {
  fase: Fase
  // null = Mezclado. Se recuerda para "jugar de nuevo".
  categoriaId: string | null
  partidaId: string | null
  pregunta: PreguntaJuego | null
  numero: number
  vidas: number
  puntaje: number
  // Momento (Date.now) en que llegó la pregunta: el temporizador cuenta desde aquí.
  inicioPregunta: number
  revelacion: Revelacion | null
  // Resultado que llegó junto con la última respuesta (sin vidas): se
  // muestra cuando el jugador pasa de pantalla.
  resultadoPendiente: ResultadoPartida | null
  resultado: ResultadoPartida | null
  motivoFin: MotivoFin | null
  ocupado: boolean
  error: string
}

export type AccionPartida =
  | { tipo: 'solicitud' }
  | { tipo: 'fallo'; mensaje: string }
  | {
      tipo: 'partida-iniciada'
      partidaId: string
      categoriaId: string | null
      paso: PasoPartida
      ahora: number
    }
  | { tipo: 'paso'; paso: PasoPartida; ahora: number }
  | { tipo: 'respuesta'; elegida: number | null; verificada: RespuestaVerificada }
  | { tipo: 'ver-resultado' }
  | { tipo: 'volver' }

export const ESTADO_INICIAL: EstadoPartida = {
  fase: 'seleccion',
  categoriaId: null,
  partidaId: null,
  pregunta: null,
  numero: 1,
  vidas: VIDAS_INICIALES,
  puntaje: 0,
  inicioPregunta: 0,
  revelacion: null,
  resultadoPendiente: null,
  resultado: null,
  motivoFin: null,
  ocupado: false,
  error: '',
}

function aplicarPaso(estado: EstadoPartida, paso: PasoPartida, ahora: number): EstadoPartida {
  const base = { ...estado, ocupado: false, error: '', revelacion: null }

  if (paso.terminada) {
    // Terminó sin ninguna respuesta: la categoría no tenía preguntas.
    if (paso.resultado.total_respondidas === 0) {
      return { ...base, fase: 'sin-preguntas', pregunta: null }
    }
    return { ...base, fase: 'resultado', resultado: paso.resultado, motivoFin: 'preguntas' }
  }

  return {
    ...base,
    fase: 'jugando',
    pregunta: paso.pregunta,
    numero: paso.numero,
    vidas: paso.vidas,
    puntaje: paso.puntaje,
    inicioPregunta: ahora,
  }
}

export function reducirPartida(estado: EstadoPartida, accion: AccionPartida): EstadoPartida {
  switch (accion.tipo) {
    case 'solicitud':
      return { ...estado, ocupado: true, error: '' }

    case 'fallo':
      return { ...estado, ocupado: false, error: accion.mensaje }

    case 'partida-iniciada':
      return aplicarPaso(
        {
          ...ESTADO_INICIAL,
          partidaId: accion.partidaId,
          categoriaId: accion.categoriaId,
        },
        accion.paso,
        accion.ahora
      )

    case 'paso':
      return aplicarPaso(estado, accion.paso, accion.ahora)

    case 'respuesta': {
      const { verificada } = accion
      return {
        ...estado,
        ocupado: false,
        error: '',
        vidas: verificada.vidas,
        puntaje: verificada.puntaje,
        revelacion: {
          elegida: accion.elegida,
          correcta: verificada.respuesta_correcta,
          acerto: verificada.correcta,
          puntosGanados: Math.max(0, verificada.puntaje - estado.puntaje),
        },
        resultadoPendiente: verificada.terminada ? verificada.resultado : null,
      }
    }

    case 'ver-resultado':
      if (!estado.resultadoPendiente) return estado
      return {
        ...estado,
        fase: 'resultado',
        resultado: estado.resultadoPendiente,
        resultadoPendiente: null,
        motivoFin: 'vidas',
      }

    case 'volver':
      return { ...ESTADO_INICIAL, categoriaId: estado.categoriaId }
  }
}
