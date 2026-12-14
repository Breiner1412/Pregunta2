import Link from 'next/link'
import { unstable_rethrow } from 'next/navigation'
import { obtenerSesion, type Sesion } from '@/lib/consultas'
import { BotonSalir } from './BotonSalir'
import { EnlaceNav } from './EnlaceNav'

// La cabecera está en el layout raíz, fuera de cualquier error.tsx: si la
// base falla, se muestra como invitado en vez de tirar el sitio entero.
async function sesionOInvitado(): Promise<Sesion> {
  try {
    return await obtenerSesion()
  } catch (error) {
    // Errores internos de Next (render dinámico, redirect) no se tragan.
    unstable_rethrow(error)
    console.error('[cabecera] no se pudo leer la sesión', error)
    return { estado: 'invitado' }
  }
}

// Navegación común a todas las páginas. Lee la sesión en el servidor, así
// que no hay parpadeo de "invitado" mientras carga.
export async function Cabecera() {
  const sesion = await sesionOInvitado()

  return (
    <header className="border-b border-white/5 bg-ink/70 backdrop-blur">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
        <Link href="/" className="font-display text-lg tracking-wide text-paper">
          ANIME<span className="text-brand">·</span>TRIVIA
        </Link>

        <nav aria-label="Principal" className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <EnlaceNav href="/jugar">Jugar</EnlaceNav>
          <EnlaceNav href="/ranking">Ranking</EnlaceNav>
          {sesion.estado === 'con-perfil' && sesion.esAdmin && (
            <EnlaceNav href="/admin/preguntas">Admin</EnlaceNav>
          )}

          <span aria-hidden="true" className="hidden h-4 w-px bg-white/10 sm:block" />

          {sesion.estado === 'invitado' && <EnlaceNav href="/login">Entrar</EnlaceNav>}
          {sesion.estado === 'sin-perfil' && (
            <>
              <EnlaceNav href="/completar-perfil">Completar perfil</EnlaceNav>
              <BotonSalir />
            </>
          )}
          {sesion.estado === 'con-perfil' && (
            <>
              <EnlaceNav href="/cuenta">
                <span className="font-semibold">{sesion.nombreUsuario}</span>
              </EnlaceNav>
              <BotonSalir />
            </>
          )}
        </nav>
      </div>
    </header>
  )
}

export function CabeceraCargando() {
  return <div aria-hidden="true" className="h-[53px] border-b border-white/5 bg-ink/70" />
}
