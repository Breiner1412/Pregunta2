import Link from 'next/link'
import { Aviso, Boton } from '@/components/ui'
import type { ResultadoPartida } from '@/types/game'
import type { MotivoFin } from '../_partida/estado'
import type { EstadoSesion } from './Juego'

interface Props {
  resultado: ResultadoPartida
  motivoFin: MotivoFin | null
  nombreCategoria: string
  estadoSesion: EstadoSesion
  ocupado: boolean
  error: string
  onRepetir: () => void
  onElegirOtra: () => void
}

const TEXTO_GUARDADO: Record<EstadoSesion, string> = {
  'con-perfil': 'Guardado en tu cuenta ✓',
  'sin-perfil': 'Sin perfil de trivia: esta partida no suma al ranking',
  invitado: 'Partida de invitado (no suma al ranking)',
}

export function PantallaResultado({
  resultado,
  motivoFin,
  nombreCategoria,
  estadoSesion,
  ocupado,
  error,
  onRepetir,
  onElegirOtra,
}: Props) {
  const sinPreguntas = motivoFin === 'preguntas'

  return (
    <div className="mx-auto w-full max-w-2xl animate-aparecer p-6 text-center">
      <h1 className="mb-2 text-3xl font-bold">
        {sinPreguntas ? '¡Te acabaste todas las preguntas! 🎉' : '¡Partida terminada!'}
      </h1>
      <p className="mb-6 text-ink-soft">
        {sinPreguntas
          ? `No quedan más preguntas en ${nombreCategoria} por ahora.`
          : 'Te quedaste sin vidas.'}
      </p>

      <div className="mb-6 rounded-2xl border border-white/5 bg-surface p-8">
        <p className="mb-2 text-ink-soft">
          {resultado.correctas} correctas de {resultado.total_respondidas} respondidas
        </p>
        <p className="font-mono text-5xl font-bold text-brand [text-shadow:0_0_30px_rgba(255,61,113,0.4)]">
          {resultado.puntaje}
        </p>
        <p className="mt-1 text-xs uppercase tracking-wide text-ink-soft">puntos</p>
        <p className="mt-4 text-sm text-ink-soft">{TEXTO_GUARDADO[estadoSesion]}</p>
      </div>

      <Aviso tipo="error" className="mb-4">
        {error}
      </Aviso>

      <div className="flex flex-col justify-center gap-3 sm:flex-row">
        <Boton onClick={onRepetir} disabled={ocupado}>
          {ocupado ? 'Preparando...' : `Jugar de nuevo · ${nombreCategoria}`}
        </Boton>
        <Boton variante="secundario" onClick={onElegirOtra} disabled={ocupado}>
          Elegir otra categoría
        </Boton>
      </div>
      <Link href="/ranking" className="mt-6 inline-block text-sm text-accent hover:underline">
        🏆 Ver ranking
      </Link>
    </div>
  )
}
