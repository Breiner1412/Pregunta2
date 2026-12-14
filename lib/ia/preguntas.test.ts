import { describe, expect, it } from 'vitest'
import { extraerPreguntas } from './preguntas'

const valida = {
  pregunta: '¿Capital de Japón?',
  opciones: ['Tokio', 'Kioto', 'Osaka', 'Nagoya'],
  respuesta_correcta: 0,
  dificultad: 1,
}

describe('extraerPreguntas', () => {
  it('devuelve null si el texto no es JSON', () => {
    expect(extraerPreguntas('esto no es json')).toBeNull()
  })

  it('devuelve null si el JSON no tiene la forma de un lote', () => {
    expect(extraerPreguntas('{"otra":"cosa"}')).toBeNull()
    expect(extraerPreguntas('[]')).toBeNull()
  })

  it('descarta solo las preguntas inválidas y cuenta todas las generadas', () => {
    const lote = {
      preguntas: [
        valida,
        { ...valida, pregunta: '¿Otra?', opciones: ['a', 'a', 'b', 'c'] },
        { ...valida, pregunta: '¿Y otra?', respuesta_correcta: 7 },
        'basura',
      ],
    }
    const resultado = extraerPreguntas(JSON.stringify(lote))
    expect(resultado?.generadas).toBe(4)
    expect(resultado?.validas).toEqual([valida])
  })

  it('acepta un lote vacío', () => {
    expect(extraerPreguntas('{"preguntas":[]}')).toEqual({ generadas: 0, validas: [] })
  })
})
