import { createBrowserClient } from '@supabase/ssr'
import type { Database } from '@/types/database'
import { ESQUEMA_DB } from './esquema'

// Cliente para componentes de cliente ('use client'): usa la sesión del navegador.
export function crearClienteNavegador() {
  return createBrowserClient<Database, typeof ESQUEMA_DB>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { db: { schema: ESQUEMA_DB } }
  )
}
