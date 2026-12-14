import Link from 'next/link'
import { Aviso } from '@/components/ui'
import { VIDAS_INICIALES } from '@/lib/reglas'
import type { Categoria } from '@/types/game'
import type { EstadoSesion } from './Juego'

interface Props {
  categorias: Categoria[]
  estadoSesion: EstadoSesion
  ocupado: boolean
  error: string
  onElegir: (categoriaId: string | null) => void
}

const CLASE_CATEGORIA =
  'rounded-xl border border-white/5 bg-surface p-4 text-left font-medium text-paper transition hover:border-accent/50 disabled:opacity-50'

function InvitacionSesion({ estadoSesion }: { estadoSesion: EstadoSesion }) {
  if (estadoSesion === 'con-perfil') return null
  const destino = estadoSesion === 'sin-perfil' ? '/completar-perfil' : '/login'
  const texto =
    estadoSesion === 'sin-perfil'
      ? 'Completa tu perfil para guardar tu puntaje en el ranking'
      : 'Inicia sesión para guardar tu puntaje en el ranking'
  return (
    <p className="mb-6 rounded-xl border border-accent/20 bg-accent/5 p-3 text-sm text-ink-soft">
      Estás jugando como invitado.{' '}
      <Link href={destino} className="text-accent underline-offset-2 hover:underline">
        {texto} →
      </Link>
    </p>
  )
}

export function SeleccionCategoria({ categorias, estadoSesion, ocupado, error, onElegir }: Props) {
  return (
    <div className="mx-auto w-full max-w-2xl animate-aparecer p-6">
      <h1 className="mb-2 text-3xl font-bold">Elige una categoría</h1>
      <p className="mb-6 text-sm text-ink-soft">
        Tienes {VIDAS_INICIALES} vidas — la partida sigue hasta que te equivoques {VIDAS_INICIALES}{' '}
        veces o se acaben las preguntas.
      </p>

      <InvitacionSesion estadoSesion={estadoSesion} />

      <Aviso tipo="error" className="mb-4">
        {error}
      </Aviso>
      {ocupado && (
        <p role="status" className="mb-4 font-mono text-sm text-ink-soft">
          Preparando partida...
        </p>
      )}

      <div className="grid grid-cols-2 gap-3" aria-busy={ocupado}>
        <button
          type="button"
          onClick={() => onElegir(null)}
          disabled={ocupado}
          className="col-span-2 rounded-xl bg-brand p-4 font-bold text-paper shadow-[0_0_25px_-10px_rgba(255,61,113,0.6)] transition hover:brightness-110 disabled:opacity-50"
        >
          🎲 Mezclado (todas las categorías)
        </button>
        {categorias.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => onElegir(c.id)}
            disabled={ocupado}
            className={CLASE_CATEGORIA}
          >
            {c.nombre}
          </button>
        ))}
      </div>

      {categorias.length === 0 && (
        <p className="mt-4 text-sm text-ink-soft">
          No hay categorías individuales disponibles por ahora; puedes jugar en modo Mezclado.
        </p>
      )}
    </div>
  )
}
