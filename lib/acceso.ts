import 'server-only'
import { redirect } from 'next/navigation'
import { obtenerSesion } from '@/lib/consultas'

// Corta el render si la sesión no es de un admin: sin sesión se va al
// login, y sin fila en trivia.admins se vuelve al juego. Se llama desde el
// layout de /admin y también desde cada página, porque Next renderiza el
// layout y la página en paralelo: la página no puede asumir que el layout
// ya verificó antes de que ella lea datos.
export async function exigirAdmin(): Promise<void> {
  const sesion = await obtenerSesion()
  if (sesion.estado === 'invitado') redirect('/login')
  if (sesion.estado !== 'con-perfil' || !sesion.esAdmin) redirect('/jugar')
}
