import type { Metadata } from 'next'
import Link from 'next/link'
import { obtenerCategoriasActivas, obtenerSesion } from '@/lib/consultas'
import { crearClienteServidor } from '@/lib/supabase/server'
import type { Categoria, PerfilRanking } from '@/types/game'
import { FilaRanking } from './FilaRanking'

export const metadata: Metadata = { title: 'Ranking' }

const TOP_N = 20
const COLUMNAS = 'usuario_id, mejor_puntaje, partidas_jugadas, perfiles(nombre_usuario)'

// Fila de mejores_puntajes con el perfil embebido.
interface FilaEmbebida {
  usuario_id: string
  mejor_puntaje: number
  partidas_jugadas: number
  perfiles: { nombre_usuario: string } | null
}

function aEntrada(fila: FilaEmbebida): PerfilRanking {
  return {
    usuario_id: fila.usuario_id,
    mejor_puntaje: fila.mejor_puntaje,
    partidas_jugadas: fila.partidas_jugadas,
    nombre_usuario: fila.perfiles?.nombre_usuario ?? '???',
  }
}

interface PuestoPropio {
  entrada: PerfilRanking
  posicion: number
}

// null = Mezclado. Los errores se lanzan: mejor una página de error que
// "todavía nadie tiene puntaje" cuando en realidad la base no respondió.
async function leerRanking(categoriaId: string | null, usuarioId: string | null) {
  const supabase = await crearClienteServidor()

  const base = supabase.from('mejores_puntajes').select(COLUMNAS)
  const top = await (
    categoriaId ? base.eq('categoria_id', categoriaId) : base.is('categoria_id', null)
  )
    .order('mejor_puntaje', { ascending: false })
    .limit(TOP_N)
  if (top.error) throw new Error(`No se pudo leer el ranking: ${top.error.message}`)

  const entradas = top.data.map(aEntrada)
  if (!usuarioId || entradas.some((e) => e.usuario_id === usuarioId)) {
    return { entradas, propio: null }
  }

  // El usuario no está en el top: se busca su fila y su posición aparte.
  const basePropio = supabase.from('mejores_puntajes').select(COLUMNAS).eq('usuario_id', usuarioId)
  const propio = await (
    categoriaId ? basePropio.eq('categoria_id', categoriaId) : basePropio.is('categoria_id', null)
  ).maybeSingle()
  if (propio.error) throw new Error(`No se pudo leer tu puntaje: ${propio.error.message}`)
  if (!propio.data) return { entradas, propio: null }

  const posicion = await supabase.rpc('obtener_posicion_categoria', {
    p_usuario: usuarioId,
    p_categoria: categoriaId ?? undefined,
  })
  if (posicion.error) throw new Error(`No se pudo leer tu posición: ${posicion.error.message}`)

  const puesto: PuestoPropio | null =
    typeof posicion.data === 'number'
      ? { entrada: aEntrada(propio.data), posicion: posicion.data }
      : null
  return { entradas, propio: puesto }
}

function Pestanas({ categorias, activa }: { categorias: Categoria[]; activa: Categoria | null }) {
  const opciones = [{ slug: null, nombre: '🎲 Mezclado' }, ...categorias]
  return (
    <nav aria-label="Categoría del ranking" className="-mx-6 mb-6 overflow-x-auto px-6 pb-2">
      <ul className="flex gap-2">
        {opciones.map((c) => {
          const esActiva = (activa?.slug ?? null) === c.slug
          return (
            <li key={c.slug ?? 'mezclado'}>
              <Link
                href={c.slug ? `/ranking?categoria=${encodeURIComponent(c.slug)}` : '/ranking'}
                aria-current={esActiva ? 'page' : undefined}
                scroll={false}
                className={`block whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${
                  esActiva
                    ? 'bg-brand text-paper'
                    : 'border border-white/5 bg-surface text-ink-soft hover:text-paper'
                }`}
              >
                {c.nombre}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export default async function RankingPage({ searchParams }: PageProps<'/ranking'>) {
  const [categorias, sesion, { categoria: slug }] = await Promise.all([
    obtenerCategoriasActivas(),
    obtenerSesion(),
    searchParams,
  ])

  const activa = categorias.find((c) => c.slug === slug) ?? null
  const usuarioId = sesion.estado === 'invitado' ? null : sesion.usuarioId
  const { entradas, propio } = await leerRanking(activa?.id ?? null, usuarioId)

  return (
    <div className="mx-auto w-full max-w-xl p-6">
      <h1 className="mb-4 text-3xl font-bold">🏆 Ranking</h1>
      <Pestanas categorias={categorias} activa={activa} />

      {entradas.length === 0 ? (
        <div className="py-10 text-center">
          <p className="mb-4 text-ink-soft">
            Todavía nadie tiene puntaje en {activa?.nombre ?? 'Mezclado'}. ¡Sé el primero!
          </p>
          <Link
            href={activa ? `/jugar?categoria=${encodeURIComponent(activa.slug)}` : '/jugar'}
            className="text-accent hover:underline"
          >
            Jugar ahora →
          </Link>
        </div>
      ) : (
        <ol className="space-y-2">
          {entradas.map((p, idx) => (
            <li key={p.usuario_id}>
              <FilaRanking entrada={p} posicion={idx + 1} esPropia={p.usuario_id === usuarioId} />
            </li>
          ))}
        </ol>
      )}

      {propio && (
        <div className="mt-6">
          <p className="mb-2 font-mono text-xs uppercase tracking-wide text-ink-soft">
            Tu posición
          </p>
          <FilaRanking entrada={propio.entrada} posicion={propio.posicion} esPropia destacada />
        </div>
      )}

      {sesion.estado === 'invitado' && (
        <p className="mt-6 text-center text-sm text-ink-soft">
          <Link href="/login" className="text-accent hover:underline">
            Inicia sesión
          </Link>{' '}
          para aparecer en el ranking.
        </p>
      )}
    </div>
  )
}
