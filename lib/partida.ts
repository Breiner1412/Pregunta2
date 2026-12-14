import 'server-only'
import { NextResponse } from 'next/server'
import type { z } from 'zod'
import { crearClienteServidor } from '@/lib/supabase/server'
import { identificarCliente, permitirPeticion, type LimiteTasa } from '@/lib/rate-limit'

// Id del usuario con sesión, o null si juega como invitado.
export async function obtenerUsuarioId(): Promise<string | null> {
  const supabase = await crearClienteServidor()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  return user?.id ?? null
}

// Una partida normal hace una petición cada pocos segundos; esto solo frena
// scripts que inician partidas o responden en ráfaga.
const LIMITES: Record<'iniciar' | 'jugar', LimiteTasa> = {
  iniciar: { maximo: 20, ventanaMs: 10 * 60 * 1000 },
  jugar: { maximo: 60, ventanaMs: 60 * 1000 },
}

// Devuelve una respuesta 429 si el cliente superó el límite, o null si puede seguir.
export function limitarTasa(
  request: Request,
  usuarioId: string | null,
  accion: keyof typeof LIMITES
): NextResponse | null {
  const clave = `${accion}:${identificarCliente(request, usuarioId)}`
  if (permitirPeticion(clave, LIMITES[accion])) return null
  return NextResponse.json({ error: 'Demasiadas peticiones, espera un momento' }, { status: 429 })
}

export function datosInvalidos() {
  return NextResponse.json({ error: 'Datos inválidos' }, { status: 400 })
}

// Errores que las funciones de partida lanzan a propósito (raise exception).
const ERRORES_CONOCIDOS: Record<string, { status: number; mensaje: string }> = {
  partida_no_encontrada: { status: 404, mensaje: 'Partida no encontrada' },
  categoria_no_encontrada: { status: 404, mensaje: 'Categoría no encontrada' },
  partida_finalizada: { status: 409, mensaje: 'La partida ya terminó' },
  pregunta_no_vigente: { status: 409, mensaje: 'Esa pregunta ya no está en juego' },
}

// Traduce un error de la base a una respuesta sin detalles internos.
export function respuestaDeError(error: { message: string }, contexto: string) {
  const conocido = ERRORES_CONOCIDOS[error.message]
  if (conocido) {
    return NextResponse.json({ error: conocido.mensaje }, { status: conocido.status })
  }
  console.error(`[${contexto}]`, error)
  return NextResponse.json({ error: 'Error interno' }, { status: 500 })
}

// Valida el jsonb que devuelve una función SQL antes de mandarlo al
// navegador: si la forma cambió en la base, falla aquí con un log claro.
export function respuestaValidada<T extends z.ZodType>(
  datos: unknown,
  esquema: T,
  contexto: string
) {
  const resultado = esquema.safeParse(datos)
  if (!resultado.success) {
    console.error(`[${contexto}] respuesta de la base con forma inesperada`, resultado.error.issues)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
  return NextResponse.json(resultado.data)
}
