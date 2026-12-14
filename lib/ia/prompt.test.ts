import { describe, expect, it } from 'vitest'
import { construirPrompt, NIVEL_DESCRIPCION } from './prompt'

const base = {
  cantidad: 5,
  nombreCategoria: 'Anime y Manga',
  dificultad: undefined,
  existentes: [],
}

describe('construirPrompt', () => {
  it('incluye cantidad, categoría y la escala completa', () => {
    const prompt = construirPrompt(base)
    expect(prompt).toContain('exactamente 5 preguntas')
    expect(prompt).toContain('"Anime y Manga"')
    for (const descripcion of Object.values(NIVEL_DESCRIPCION))
      expect(prompt).toContain(descripcion)
  })

  it('pide repartir dificultades si no se fija una', () => {
    expect(construirPrompt(base)).toContain('Distribuye las preguntas de forma pareja')
  })

  it('fija la dificultad pedida', () => {
    expect(construirPrompt({ ...base, dificultad: 4 })).toContain(
      'Todas las preguntas deben ser de dificultad 4'
    )
  })

  it('lista las preguntas existentes para no repetirlas', () => {
    const prompt = construirPrompt({
      ...base,
      existentes: ['¿Quién es Goku?', '¿Qué es un shinigami?'],
    })
    expect(prompt).toContain('  - ¿Quién es Goku?')
    expect(prompt).toContain('  - ¿Qué es un shinigami?')
    expect(construirPrompt(base)).toContain('(ninguna todavía)')
  })
})
