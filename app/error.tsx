'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { Boton, clasesBoton } from '@/components/ui'

// Cualquier error inesperado al renderizar una página (por ejemplo, la base
// no responde) cae aquí en vez de dejar la pantalla en blanco.
export default function ErrorPagina({
  error,
  retry,
}: {
  error: Error & { digest?: string }
  retry: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center p-6 text-center">
      <h1 className="mb-2 text-2xl font-bold">Algo salió mal</h1>
      <p className="mb-6 text-ink-soft">
        No pudimos cargar esta página. Puede ser un problema momentáneo de conexión.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Boton onClick={() => retry()}>Reintentar</Boton>
        <Link href="/" className={clasesBoton('secundario')}>
          Ir al inicio
        </Link>
      </div>
    </div>
  )
}
