'use client'

import { useEffect, useRef } from 'react'
import { Aviso, Boton } from '@/components/ui'
import type { PreguntaJuego } from '@/types/game'
import type { Revelacion } from '../_partida/estado'
import { AnilloTiempo } from './AnilloTiempo'
import { Vidas } from './Vidas'

interface Props {
  pregunta: PreguntaJuego
  nombreCategoria: string
  numero: number
  vidas: number
  puntaje: number
  inicioPregunta: number
  revelacion: Revelacion | null
  hayResultadoPendiente: boolean
  ocupado: boolean
  error: string
  onResponder: (indice: number | null) => void
  onSiguiente: () => void
}

type EstadoOpcion = 'normal' | 'correcta' | 'incorrecta' | 'apagada'

const ESTILO_OPCION: Record<EstadoOpcion, string> = {
  normal: 'bg-surface border border-white/5 hover:border-accent/50 text-paper',
  correcta: 'bg-ok text-ink font-semibold animate-acierto',
  incorrecta: 'bg-bad text-ink font-semibold animate-fallo',
  apagada: 'bg-surface border border-white/5 text-ink-soft opacity-50',
}

// Además del color, cada estado lleva un símbolo: verde/rojo solo no alcanza
// para quien no distingue esos colores.
const SIMBOLO_OPCION: Record<EstadoOpcion, string | null> = {
  normal: null,
  correcta: '✓',
  incorrecta: '✕',
  apagada: null,
}

function estadoOpcion(indice: number, revelacion: Revelacion | null): EstadoOpcion {
  if (!revelacion) return 'normal'
  if (indice === revelacion.correcta) return 'correcta'
  if (indice === revelacion.elegida) return 'incorrecta'
  return 'apagada'
}

function textoRevelacion(revelacion: Revelacion, opciones: string[]): string {
  if (revelacion.acerto) return `¡Correcto! +${revelacion.puntosGanados} puntos`
  const correcta = opciones[revelacion.correcta]
  if (revelacion.elegida === null) return `¡Se acabó el tiempo! La respuesta era: ${correcta}`
  return `Incorrecto. La respuesta era: ${correcta}`
}

// Atajos: 1–4 eligen una opción; Enter pasa a la siguiente pregunta.
function useAtajos(
  cantidadOpciones: number,
  revelada: boolean,
  ocupado: boolean,
  onResponder: (indice: number) => void,
  onSiguiente: () => void
) {
  useEffect(() => {
    function alPresionar(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return
      if (ocupado) return
      const indice = Number(e.key) - 1
      if (!revelada && Number.isInteger(indice) && indice >= 0 && indice < cantidadOpciones) {
        e.preventDefault()
        onResponder(indice)
      } else if (revelada && e.key === 'Enter' && !(e.target instanceof HTMLButtonElement)) {
        // Sobre un botón, Enter ya lo activa: no hay que avanzar dos veces.
        e.preventDefault()
        onSiguiente()
      }
    }
    window.addEventListener('keydown', alPresionar)
    return () => window.removeEventListener('keydown', alPresionar)
  }, [cantidadOpciones, revelada, ocupado, onResponder, onSiguiente])
}

export function PantallaPregunta({
  pregunta,
  nombreCategoria,
  numero,
  vidas,
  puntaje,
  inicioPregunta,
  revelacion,
  hayResultadoPendiente,
  ocupado,
  error,
  onResponder,
  onSiguiente,
}: Props) {
  const tituloRef = useRef<HTMLHeadingElement>(null)
  const siguienteRef = useRef<HTMLButtonElement>(null)

  useAtajos(pregunta.opciones.length, revelacion !== null, ocupado, onResponder, onSiguiente)

  // Pregunta nueva: el foco va al enunciado para que el lector de pantalla
  // lo lea. Respuesta revelada: el foco va al botón para seguir.
  useEffect(() => {
    tituloRef.current?.focus()
  }, [pregunta.id])

  useEffect(() => {
    if (revelacion) siguienteRef.current?.focus()
  }, [revelacion])

  return (
    <div className="mx-auto w-full max-w-2xl animate-aparecer p-6">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <p className="mb-1 font-mono text-xs uppercase tracking-wide text-ink-soft">
            {nombreCategoria} · Pregunta {numero} · Dif.{' '}
            {String(pregunta.dificultad).padStart(2, '0')}
          </p>
          <div className="flex items-center gap-3">
            <Vidas vidas={vidas} />
            <span className="font-mono text-sm font-bold text-paper">{puntaje} pts</span>
          </div>
        </div>
        <AnilloTiempo
          key={pregunta.id}
          inicio={inicioPregunta}
          activo={revelacion === null}
          onAgotado={() => onResponder(null)}
        />
      </div>

      <div className="mb-4 rounded-2xl border border-white/5 bg-surface p-6">
        <h1 ref={tituloRef} tabIndex={-1} className="text-xl font-semibold focus:outline-none">
          {pregunta.pregunta}
        </h1>
      </div>

      <div className="grid gap-3">
        {pregunta.opciones.map((opcion, idx) => {
          const estado = estadoOpcion(idx, revelacion)
          const simbolo = SIMBOLO_OPCION[estado]
          return (
            <button
              key={idx}
              type="button"
              disabled={revelacion !== null || ocupado}
              onClick={() => onResponder(idx)}
              className={`flex items-center gap-3 rounded-xl p-4 text-left font-medium transition-colors disabled:cursor-default ${ESTILO_OPCION[estado]}`}
            >
              <kbd
                aria-hidden="true"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current/30 font-mono text-xs opacity-70"
              >
                {simbolo ?? idx + 1}
              </kbd>
              <span>{opcion}</span>
              {simbolo && (
                <span className="sr-only">
                  {estado === 'correcta' ? '(correcta)' : '(tu respuesta)'}
                </span>
              )}
            </button>
          )
        })}
      </div>

      <div aria-live="polite" className="mt-4 min-h-6 text-center text-sm">
        {revelacion ? (
          <p className={revelacion.acerto ? 'font-semibold text-ok' : 'font-semibold text-bad'}>
            {textoRevelacion(revelacion, pregunta.opciones)}
          </p>
        ) : (
          ocupado && <p className="font-mono text-ink-soft">verificando...</p>
        )}
      </div>

      <Aviso tipo="error" className="mt-2 text-center">
        {error}
      </Aviso>

      {revelacion ? (
        <Boton ref={siguienteRef} onClick={onSiguiente} disabled={ocupado} className="mt-6 w-full">
          {hayResultadoPendiente ? 'Ver resultados' : 'Siguiente pregunta'}
          <span aria-hidden="true" className="font-mono text-xs opacity-70">
            ↵
          </span>
        </Boton>
      ) : (
        <p className="mt-6 hidden text-center font-mono text-xs text-ink-soft sm:block">
          Atajo: teclas 1–4 para responder
        </p>
      )}
    </div>
  )
}
