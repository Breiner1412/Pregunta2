import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { obtenerSesion } from '@/lib/consultas'
import { rutaInternaSegura } from '@/lib/redireccion'
import { FormularioPerfil } from './FormularioPerfil'

export const metadata: Metadata = { title: 'Completa tu perfil' }

export default async function CompletarPerfilPage({
  searchParams,
}: PageProps<'/completar-perfil'>) {
  const [sesion, { next }] = await Promise.all([obtenerSesion(), searchParams])
  const destino = rutaInternaSegura(typeof next === 'string' ? next : null)

  if (sesion.estado === 'invitado') redirect('/login')
  // Si ya tiene perfil, no necesita estar aquí.
  if (sesion.estado === 'con-perfil') redirect(destino)

  return (
    <div className="mx-auto mt-10 w-full max-w-md p-6 sm:mt-16">
      <h1 className="mb-2 text-center text-2xl font-bold">¡Casi listo! 🎮</h1>
      <p className="mb-6 text-center text-ink-soft">
        Elige un nombre de usuario para el ranking global.
      </p>
      <FormularioPerfil usuarioId={sesion.usuarioId} destino={destino} />
    </div>
  )
}
