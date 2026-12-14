import { describe, expect, it } from 'vitest'
import { identificarCliente, permitirPeticion } from './rate-limit'

const LIMITE = { maximo: 3, ventanaMs: 1000 }

// Cada test usa claves propias: el mapa de ventanas es global al módulo.
describe('permitirPeticion', () => {
  it('permite hasta el máximo dentro de la ventana y luego bloquea', () => {
    const t = 1_000_000
    expect(permitirPeticion('a', LIMITE, t)).toBe(true)
    expect(permitirPeticion('a', LIMITE, t + 1)).toBe(true)
    expect(permitirPeticion('a', LIMITE, t + 2)).toBe(true)
    expect(permitirPeticion('a', LIMITE, t + 3)).toBe(false)
  })

  it('vuelve a permitir cuando vence la ventana', () => {
    const t = 2_000_000
    for (let i = 0; i < LIMITE.maximo; i++) permitirPeticion('b', LIMITE, t)
    expect(permitirPeticion('b', LIMITE, t + 999)).toBe(false)
    expect(permitirPeticion('b', LIMITE, t + 1000)).toBe(true)
  })

  it('cuenta cada clave por separado', () => {
    const t = 3_000_000
    for (let i = 0; i < LIMITE.maximo; i++) permitirPeticion('c', LIMITE, t)
    expect(permitirPeticion('c', LIMITE, t)).toBe(false)
    expect(permitirPeticion('d', LIMITE, t)).toBe(true)
  })
})

describe('identificarCliente', () => {
  const peticion = (headers: Record<string, string>) => new Request('http://x.test', { headers })

  it('prefiere el usuario con sesión sobre la IP', () => {
    expect(identificarCliente(peticion({ 'x-forwarded-for': '1.1.1.1' }), 'u1')).toBe('usuario:u1')
  })

  it('usa la primera IP de x-forwarded-for', () => {
    expect(identificarCliente(peticion({ 'x-forwarded-for': '1.1.1.1, 2.2.2.2' }), null)).toBe(
      'ip:1.1.1.1'
    )
  })

  it('cae a x-real-ip y luego a "desconocido"', () => {
    expect(identificarCliente(peticion({ 'x-real-ip': '3.3.3.3' }), null)).toBe('ip:3.3.3.3')
    expect(identificarCliente(peticion({}), null)).toBe('ip:desconocido')
  })
})
