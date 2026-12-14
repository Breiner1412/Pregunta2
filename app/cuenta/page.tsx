import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Tarjeta } from '@/components/ui'
import { obtenerSesion } from '@/lib/consultas'
import { FormularioPassword } from './FormularioPassword'

export const metadata: Metadata = { title: 'Tu cuenta' }

export default async function CuentaPage() {
  const sesion = await obtenerSesion()
  if (sesion.estado === 'invitado') redirect('/login')
  if (sesion.estado === 'sin-perfil') redirect('/completar-perfil?next=/cuenta')

  return (
    <div className="mx-auto mt-10 w-full max-w-md p-6 sm:mt-16">
      <h1 className="mb-6 text-2xl font-bold">Tu cuenta</h1>

      <Tarjeta>
        <dl className="mb-6 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 font-mono text-sm">
          <dt className="text-ink-soft">usuario</dt>
          <dd className="truncate text-paper">{sesion.nombreUsuario}</dd>
          <dt className="text-ink-soft">correo</dt>
          <dd className="truncate text-paper">{sesion.email}</dd>
        </dl>

        <h2 className="mb-2 text-lg font-semibold">Configurar contraseña</h2>
        <p className="mb-4 text-sm text-ink-soft">
          Con una contraseña puedes entrar directo la próxima vez, sin esperar el correo.
        </p>
        <FormularioPassword />
      </Tarjeta>
    </div>
  )
}
