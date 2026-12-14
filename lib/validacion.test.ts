import { describe, expect, it } from 'vitest'
import {
  esquemaAprobarPregunta,
  esquemaContenidoPregunta,
  esquemaGenerarPreguntas,
  esquemaIniciarPartida,
  esquemaPasoPartida,
  esquemaResponderPregunta,
  leerCuerpoValidado,
} from './validacion'

const UUID = '3f2504e0-4f89-41d3-9a0c-0305e82c3301'

const preguntaValida = {
  pregunta: '¿Quién escribió One Piece?',
  opciones: ['Eiichiro Oda', 'Akira Toriyama', 'Masashi Kishimoto', 'Tite Kubo'],
  respuesta_correcta: 0,
  dificultad: 2,
}

describe('esquemaIniciarPartida', () => {
  it('trata la categoría ausente como Mezclado (null)', () => {
    expect(esquemaIniciarPartida.parse({})).toEqual({ categoria_id: null })
  })

  it('rechaza ids que no son uuid', () => {
    expect(esquemaIniciarPartida.safeParse({ categoria_id: 'anime' }).success).toBe(false)
  })
})

describe('esquemaResponderPregunta', () => {
  it('acepta null como tiempo agotado', () => {
    const r = esquemaResponderPregunta.parse({
      partida_id: UUID,
      pregunta_id: UUID,
      respuesta_dada: null,
    })
    expect(r.respuesta_dada).toBeNull()
  })

  it('rechaza índices fuera de 0..3', () => {
    for (const respuesta_dada of [-1, 4, 1.5]) {
      const r = esquemaResponderPregunta.safeParse({
        partida_id: UUID,
        pregunta_id: UUID,
        respuesta_dada,
      })
      expect(r.success).toBe(false)
    }
  })
})

describe('esquemaGenerarPreguntas', () => {
  it('usa 10 preguntas por defecto y limita a 25', () => {
    expect(esquemaGenerarPreguntas.parse({ categoria_id: UUID }).cantidad).toBe(10)
    expect(esquemaGenerarPreguntas.safeParse({ categoria_id: UUID, cantidad: 26 }).success).toBe(
      false
    )
  })
})

describe('esquemaContenidoPregunta', () => {
  it('acepta una pregunta bien formada', () => {
    expect(esquemaContenidoPregunta.safeParse(preguntaValida).success).toBe(true)
  })

  it('rechaza opciones repetidas sin importar mayúsculas', () => {
    const opciones = ['Oda', 'oda', 'Toriyama', 'Kubo']
    expect(esquemaContenidoPregunta.safeParse({ ...preguntaValida, opciones }).success).toBe(false)
  })

  it('rechaza menos o más de 4 opciones', () => {
    expect(
      esquemaContenidoPregunta.safeParse({ ...preguntaValida, opciones: ['a', 'b', 'c'] }).success
    ).toBe(false)
  })

  it('recorta espacios y rechaza textos vacíos', () => {
    const r = esquemaContenidoPregunta.safeParse({ ...preguntaValida, pregunta: '   ' })
    expect(r.success).toBe(false)
  })
})

describe('esquemaAprobarPregunta', () => {
  it('acepta un cuerpo vacío (aprobar tal cual)', () => {
    expect(esquemaAprobarPregunta.parse({})).toEqual({})
  })

  it('valida los campos corregidos', () => {
    expect(esquemaAprobarPregunta.safeParse({ dificultad: 9 }).success).toBe(false)
  })
})

describe('esquemaPasoPartida', () => {
  it('distingue una pregunta en juego de una partida terminada', () => {
    const enJuego = esquemaPasoPartida.parse({
      terminada: false,
      pregunta: {
        id: UUID,
        categoria_id: null,
        pregunta: 'x',
        opciones: ['a', 'b', 'c', 'd'],
        dificultad: 1,
      },
      numero: 1,
      vidas: 3,
      puntaje: 0,
    })
    expect(enJuego.terminada).toBe(false)

    const terminada = esquemaPasoPartida.parse({
      terminada: true,
      resultado: { correctas: 2, puntaje: 500, total_respondidas: 5 },
    })
    expect(terminada.terminada).toBe(true)
  })

  it('no deja pasar la respuesta correcta por error en la pregunta en juego', () => {
    const paso = esquemaPasoPartida.parse({
      terminada: false,
      pregunta: {
        id: UUID,
        categoria_id: null,
        pregunta: 'x',
        opciones: ['a', 'b', 'c', 'd'],
        dificultad: 1,
        respuesta_correcta: 2,
      },
      numero: 1,
      vidas: 3,
      puntaje: 0,
    })
    expect(paso.terminada === false && 'respuesta_correcta' in paso.pregunta).toBe(false)
  })
})

describe('leerCuerpoValidado', () => {
  const peticion = (cuerpo: string) =>
    new Request('http://x.test', { method: 'POST', body: cuerpo })

  it('devuelve los datos validados', async () => {
    expect(
      await leerCuerpoValidado(
        peticion(JSON.stringify({ categoria_id: UUID })),
        esquemaIniciarPartida
      )
    ).toEqual({
      categoria_id: UUID,
    })
  })

  it('devuelve null si no es JSON o no cumple el esquema', async () => {
    expect(await leerCuerpoValidado(peticion('no json'), esquemaIniciarPartida)).toBeNull()
    expect(
      await leerCuerpoValidado(peticion('{"categoria_id":1}'), esquemaIniciarPartida)
    ).toBeNull()
  })
})
