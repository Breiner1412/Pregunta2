import { describe, expect, it } from 'vitest'
import type { PasoPartida, PreguntaJuego, RespuestaVerificada } from '@/types/game'
import { ESTADO_INICIAL, reducirPartida, type EstadoPartida } from './estado'

const pregunta: PreguntaJuego = {
  id: 'p1',
  categoria_id: null,
  pregunta: '¿?',
  opciones: ['a', 'b', 'c', 'd'],
  dificultad: 1,
}

const pasoEnJuego: PasoPartida = { terminada: false, pregunta, numero: 1, vidas: 3, puntaje: 0 }

function jugando(): EstadoPartida {
  return reducirPartida(ESTADO_INICIAL, {
    tipo: 'partida-iniciada',
    partidaId: 'partida',
    categoriaId: 'cat',
    paso: pasoEnJuego,
    ahora: 1000,
  })
}

function verificada(extra: Partial<RespuestaVerificada>): RespuestaVerificada {
  return {
    correcta: true,
    respuesta_correcta: 1,
    vidas: 3,
    puntaje: 150,
    terminada: false,
    resultado: null,
    ...extra,
  }
}

describe('reducirPartida', () => {
  it('al iniciar muestra la primera pregunta y guarda la categoría', () => {
    const estado = jugando()
    expect(estado.fase).toBe('jugando')
    expect(estado.pregunta).toEqual(pregunta)
    expect(estado.categoriaId).toBe('cat')
    expect(estado.inicioPregunta).toBe(1000)
  })

  it('una partida que termina sin respuestas es una categoría sin preguntas', () => {
    const estado = reducirPartida(ESTADO_INICIAL, {
      tipo: 'partida-iniciada',
      partidaId: 'partida',
      categoriaId: 'cat',
      paso: { terminada: true, resultado: { correctas: 0, puntaje: 0, total_respondidas: 0 } },
      ahora: 0,
    })
    expect(estado.fase).toBe('sin-preguntas')
  })

  it('una respuesta correcta revela el resultado y los puntos ganados', () => {
    const estado = reducirPartida(jugando(), {
      tipo: 'respuesta',
      elegida: 1,
      verificada: verificada({}),
    })
    expect(estado.revelacion).toEqual({ elegida: 1, correcta: 1, acerto: true, puntosGanados: 150 })
    expect(estado.puntaje).toBe(150)
    expect(estado.resultadoPendiente).toBeNull()
  })

  it('un tiempo agotado se registra con elegida null', () => {
    const estado = reducirPartida(jugando(), {
      tipo: 'respuesta',
      elegida: null,
      verificada: verificada({ correcta: false, vidas: 2, puntaje: 0 }),
    })
    expect(estado.revelacion?.elegida).toBeNull()
    expect(estado.revelacion?.acerto).toBe(false)
    expect(estado.vidas).toBe(2)
  })

  it('sin vidas guarda el resultado y lo muestra al pasar de pantalla', () => {
    const resultado = { correctas: 4, puntaje: 900, total_respondidas: 7 }
    const respondida = reducirPartida(jugando(), {
      tipo: 'respuesta',
      elegida: 0,
      verificada: verificada({ correcta: false, vidas: 0, terminada: true, resultado }),
    })
    expect(respondida.fase).toBe('jugando')
    expect(respondida.resultadoPendiente).toEqual(resultado)

    const final = reducirPartida(respondida, { tipo: 'ver-resultado' })
    expect(final.fase).toBe('resultado')
    expect(final.resultado).toEqual(resultado)
    expect(final.motivoFin).toBe('vidas')
  })

  it('ver-resultado sin resultado pendiente no cambia nada', () => {
    const estado = jugando()
    expect(reducirPartida(estado, { tipo: 'ver-resultado' })).toBe(estado)
  })

  it('si se acaban las preguntas termina por "preguntas"', () => {
    const estado = reducirPartida(jugando(), {
      tipo: 'paso',
      paso: { terminada: true, resultado: { correctas: 3, puntaje: 600, total_respondidas: 3 } },
      ahora: 0,
    })
    expect(estado.fase).toBe('resultado')
    expect(estado.motivoFin).toBe('preguntas')
  })

  it('la siguiente pregunta limpia la revelación anterior', () => {
    const respondida = reducirPartida(jugando(), {
      tipo: 'respuesta',
      elegida: 1,
      verificada: verificada({}),
    })
    const siguiente = reducirPartida(respondida, {
      tipo: 'paso',
      paso: { ...pasoEnJuego, pregunta: { ...pregunta, id: 'p2' }, numero: 2, puntaje: 150 },
      ahora: 5000,
    })
    expect(siguiente.revelacion).toBeNull()
    expect(siguiente.numero).toBe(2)
    expect(siguiente.inicioPregunta).toBe(5000)
  })

  it('solicitud y fallo manejan ocupado y error sin perder la partida', () => {
    const ocupado = reducirPartida(jugando(), { tipo: 'solicitud' })
    expect(ocupado.ocupado).toBe(true)
    const fallo = reducirPartida(ocupado, { tipo: 'fallo', mensaje: 'ups' })
    expect(fallo.ocupado).toBe(false)
    expect(fallo.error).toBe('ups')
    expect(fallo.pregunta).toEqual(pregunta)
  })

  it('volver reinicia pero recuerda la última categoría', () => {
    const estado = reducirPartida(jugando(), { tipo: 'volver' })
    expect(estado.fase).toBe('seleccion')
    expect(estado.partidaId).toBeNull()
    expect(estado.categoriaId).toBe('cat')
  })
})
