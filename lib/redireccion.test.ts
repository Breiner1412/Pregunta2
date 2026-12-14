import { describe, expect, it } from 'vitest'
import { rutaInternaSegura } from './redireccion'

describe('rutaInternaSegura', () => {
  it('acepta rutas internas con query y hash', () => {
    expect(rutaInternaSegura('/jugar?x=1#arriba')).toBe('/jugar?x=1#arriba')
    expect(rutaInternaSegura('/cuenta')).toBe('/cuenta')
  })

  it('devuelve el valor por defecto si no hay valor', () => {
    expect(rutaInternaSegura(null)).toBe('/jugar')
    expect(rutaInternaSegura(undefined)).toBe('/jugar')
    expect(rutaInternaSegura('')).toBe('/jugar')
    expect(rutaInternaSegura(null, '/ranking')).toBe('/ranking')
  })

  it.each([
    ['//evil.com'],
    ['/\\evil.com'],
    ['https://evil.com'],
    ['@evil.com'],
    ['evil.com'],
    ['/\tjugar'],
    ['/jugar\n'],
    ['javascript:alert(1)'],
  ])('rechaza la redirección abierta %j', (valor) => {
    expect(rutaInternaSegura(valor)).toBe('/jugar')
  })

  it('normaliza segmentos con .. sin salir del sitio', () => {
    expect(rutaInternaSegura('/a/../ranking')).toBe('/ranking')
  })
})
