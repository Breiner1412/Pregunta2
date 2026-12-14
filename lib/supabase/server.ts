import 'server-only'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { Database } from '@/types/database'
import { ESQUEMA_DB } from './esquema'

// Cliente para Server Components y rutas: usa la sesión de las cookies y
// respeta RLS como el usuario que hace la petición.
// Usa la misma URL pública que el navegador (no la interna de Docker): la
// cookie de sesión se nombra a partir de ese host y ambos deben coincidir.
export async function crearClienteServidor() {
  const cookieStore = await cookies()

  return createServerClient<Database, typeof ESQUEMA_DB>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      db: { schema: ESQUEMA_DB },
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Se puede ignorar si se llama desde un Server Component
          }
        },
      },
    }
  )
}
