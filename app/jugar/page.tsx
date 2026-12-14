import type { Metadata } from 'next'
import { obtenerCategoriasActivas, obtenerSesion } from '@/lib/consultas'
import { Juego } from './_componentes/Juego'

export const metadata: Metadata = { title: 'Jugar' }

// Categorías y sesión se leen en el servidor; la partida en sí es
// interactiva y corre en el componente de cliente <Juego>.
export default async function JugarPage({ searchParams }: PageProps<'/jugar'>) {
  const [categorias, sesion, { categoria }] = await Promise.all([
    obtenerCategoriasActivas(),
    obtenerSesion(),
    searchParams,
  ])

  // Un slug desconocido simplemente muestra la selección.
  const slug = typeof categoria === 'string' ? categoria : null
  const categoriaInicialId = categorias.find((c) => c.slug === slug)?.id ?? null

  return (
    <Juego
      categorias={categorias}
      estadoSesion={sesion.estado}
      categoriaInicialId={categoriaInicialId}
    />
  )
}
