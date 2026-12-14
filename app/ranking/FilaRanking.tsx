import type { PerfilRanking } from '@/types/game'

const MEDALLAS: Record<number, string> = { 1: '🥇', 2: '🥈', 3: '🥉' }

interface Props {
  entrada: PerfilRanking
  posicion: number
  esPropia: boolean
  // Fila suelta bajo la tabla ("tu posición"), con otro color.
  destacada?: boolean
}

export function FilaRanking({ entrada, posicion, esPropia, destacada = false }: Props) {
  const fondo = destacada
    ? 'bg-accent/10 border-accent/30'
    : esPropia
      ? 'bg-brand/10 border-brand/40'
      : 'bg-surface border-white/5'
  const medalla = MEDALLAS[posicion]

  return (
    <div className={`flex items-center justify-between rounded-xl border p-3 ${fondo}`}>
      <div className="flex min-w-0 items-center gap-3">
        <span className="w-8 shrink-0 text-center font-mono font-bold text-ink-soft">
          {medalla ? (
            <>
              <span aria-hidden="true">{medalla}</span>
              <span className="sr-only">Puesto {posicion}</span>
            </>
          ) : (
            `#${posicion}`
          )}
        </span>
        <span className="truncate font-medium text-paper">
          {entrada.nombre_usuario}
          {esPropia && <span className="text-accent"> (tú)</span>}
        </span>
      </div>
      <div className="shrink-0 pl-2 text-right">
        <div className="font-mono font-bold text-brand">{entrada.mejor_puntaje} pts</div>
        <div className="text-xs text-ink-soft">
          {entrada.partidas_jugadas} {entrada.partidas_jugadas === 1 ? 'partida' : 'partidas'}
        </div>
      </div>
    </div>
  )
}
