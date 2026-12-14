'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

// Enlace de la cabecera que se marca como actual (aria-current) cuando la
// ruta coincide. Es de cliente porque el layout no se vuelve a renderizar
// al navegar y no puede conocer la ruta.
export function EnlaceNav({ href, children }: { href: string; children: ReactNode }) {
  const ruta = usePathname()
  const actual = ruta === href || ruta.startsWith(`${href}/`)

  return (
    <Link
      href={href}
      aria-current={actual ? 'page' : undefined}
      className={`rounded transition hover:text-paper ${actual ? 'text-paper' : 'text-ink-soft'}`}
    >
      {children}
    </Link>
  )
}
