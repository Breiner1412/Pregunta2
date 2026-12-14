import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { obtenerSesion } from '@/lib/consultas'
import { FormularioLogin } from './FormularioLogin'

export const metadata: Metadata = { title: 'Iniciar sesión' }

// /auth/callback vuelve aquí con ?error=auth si el link no sirvió.
const MENSAJE_ERROR_CALLBACK =
  'No se pudo iniciar sesión con ese link: puede haber vencido o ya se usó. Pide uno nuevo.'

export default async function LoginPage({ searchParams }: PageProps<'/login'>) {
  const [sesion, { error }] = await Promise.all([obtenerSesion(), searchParams])

  // Con sesión ya iniciada, el login no tiene nada que hacer.
  if (sesion.estado === 'con-perfil') redirect('/jugar')
  if (sesion.estado === 'sin-perfil') redirect('/completar-perfil')

  return (
    <div className="mx-auto mt-10 w-full max-w-md p-6 sm:mt-16">
      <h1 className="mb-6 text-center text-2xl font-bold">Iniciar sesión</h1>
      <FormularioLogin errorInicial={error === 'auth' ? MENSAJE_ERROR_CALLBACK : ''} />
      <p className="mt-6 text-center">
        <Link href="/jugar" className="text-accent hover:underline">
          Jugar sin cuenta →
        </Link>
      </p>
    </div>
  )
}
