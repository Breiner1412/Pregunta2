import 'server-only'
import { cache } from 'react'
import { crearClienteServidor } from '@/lib/supabase/server'
import type { Categoria } from '@/types/game'

// Consultas que comparten varias páginas. Corren en el servidor y `cache`
// las deduplica dentro de una misma petición (la cabecera y la página
// pueden pedir la sesión sin repetir la ida a Supabase).

export type Sesion =
  | { estado: 'invitado' }
  // Sesión iniciada pero sin perfil de trivia (por ejemplo, alguien que
  // viene de la otra app que comparte el auth): juega como invitado.
  | { estado: 'sin-perfil'; usuarioId: string; email: string }
  | {
      estado: 'con-perfil'
      usuarioId: string
      email: string
      nombreUsuario: string
      esAdmin: boolean
    }

export const obtenerSesion = cache(async (): Promise<Sesion> => {
  const supabase = await crearClienteServidor()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { estado: 'invitado' }

  const [perfil, admin] = await Promise.all([
    supabase.from('perfiles').select('nombre_usuario').eq('id', user.id).maybeSingle(),
    supabase.rpc('es_admin'),
  ])
  if (perfil.error) throw new Error(`No se pudo leer el perfil: ${perfil.error.message}`)

  const email = user.email ?? ''
  if (!perfil.data) return { estado: 'sin-perfil', usuarioId: user.id, email }

  return {
    estado: 'con-perfil',
    usuarioId: user.id,
    email,
    nombreUsuario: perfil.data.nombre_usuario,
    esAdmin: admin.data === true,
  }
})

// Lanza si la base no responde: la página cae en su error.tsx en vez de
// mostrar una lista vacía como si no hubiera categorías.
export const obtenerCategoriasActivas = cache(async (): Promise<Categoria[]> => {
  const supabase = await crearClienteServidor()
  const { data, error } = await supabase
    .from('categorias')
    .select('id, nombre, slug, grupo')
    .eq('activa', true)
    .order('orden')
  if (error) throw new Error(`No se pudieron leer las categorías: ${error.message}`)
  return data
})
