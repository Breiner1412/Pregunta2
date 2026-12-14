'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { crearClienteNavegador } from '@/lib/supabase/client'

export function BotonSalir() {
  const router = useRouter()
  const [saliendo, setSaliendo] = useState(false)

  async function salir() {
    setSaliendo(true)
    await crearClienteNavegador().auth.signOut()
    // Vuelve a pedir al servidor la cabecera y la página, ya sin sesión.
    router.refresh()
    setSaliendo(false)
  }

  return (
    <button
      type="button"
      onClick={salir}
      disabled={saliendo}
      className="rounded text-ink-soft transition hover:text-paper disabled:opacity-50"
    >
      {saliendo ? 'Saliendo...' : 'Salir'}
    </button>
  )
}
