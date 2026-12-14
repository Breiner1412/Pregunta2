import type { Metadata } from 'next'
import { exigirAdmin } from '@/lib/acceso'
import { obtenerCategoriasActivas } from '@/lib/consultas'
import { crearClienteServidor } from '@/lib/supabase/server'
import { PanelAdmin } from './PanelAdmin'
import { consultarPendientes } from './pendientes'

export const metadata: Metadata = { title: 'Admin · Preguntas' }

export default async function AdminPreguntasPage() {
  await exigirAdmin()
  const [categorias, pendientes] = await Promise.all([
    obtenerCategoriasActivas(),
    crearClienteServidor().then(consultarPendientes),
  ])

  return (
    <div className="mx-auto w-full max-w-2xl p-6">
      <h1 className="mb-6 text-3xl font-bold">🤖 Generar preguntas con IA</h1>
      <PanelAdmin categorias={categorias} pendientesIniciales={pendientes} />
    </div>
  )
}
