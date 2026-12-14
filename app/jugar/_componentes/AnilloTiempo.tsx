'use client'

import { useEffect, useRef, useState } from 'react'
import { DURACION_PREGUNTA_MS, SEGUNDOS_URGENTES } from '@/lib/reglas'

const TICK_MS = 100
const RADIO = 26
const CIRCUNFERENCIA = 2 * Math.PI * RADIO

interface Props {
  // Date.now() del momento en que llegó la pregunta.
  inicio: number
  // false = congelado (pregunta ya respondida).
  activo: boolean
  onAgotado: () => void
}

// El reloj vive aquí y no en la página: el tick de cada 100 ms solo vuelve
// a dibujar el anillo, no la pantalla entera. Montarlo con key=pregunta.id
// lo reinicia en cada pregunta.
export function AnilloTiempo({ inicio, activo, onAgotado }: Props) {
  const [restante, setRestante] = useState(DURACION_PREGUNTA_MS)
  const avisadoRef = useRef(false)
  const onAgotadoRef = useRef(onAgotado)

  useEffect(() => {
    onAgotadoRef.current = onAgotado
  }, [onAgotado])

  useEffect(() => {
    if (!activo) return

    const intervalo = setInterval(() => {
      const nuevo = Math.max(0, DURACION_PREGUNTA_MS - (Date.now() - inicio))
      setRestante(nuevo)
      // Se avisa una sola vez; si el aviso falla, el jugador reintenta tocando una opción.
      if (nuevo === 0 && !avisadoRef.current) {
        avisadoRef.current = true
        onAgotadoRef.current()
      }
    }, TICK_MS)

    return () => clearInterval(intervalo)
  }, [activo, inicio])

  const segundos = Math.ceil(restante / 1000)
  const progreso = restante / DURACION_PREGUNTA_MS
  const urgente = segundos <= SEGUNDOS_URGENTES

  return (
    <div
      role="timer"
      aria-label={`Quedan ${segundos} segundos`}
      className="relative h-16 w-16 shrink-0"
    >
      <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90" aria-hidden="true">
        <circle cx="32" cy="32" r={RADIO} fill="none" strokeWidth="5" className="stroke-white/10" />
        <circle
          cx="32"
          cy="32"
          r={RADIO}
          fill="none"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={CIRCUNFERENCIA}
          strokeDashoffset={CIRCUNFERENCIA * (1 - progreso)}
          className={`transition-[stroke-dashoffset,stroke] duration-100 ease-linear ${urgente ? 'stroke-bad' : 'stroke-accent'}`}
        />
      </svg>
      <span
        aria-hidden="true"
        className={`absolute inset-0 flex items-center justify-center font-mono text-lg font-bold ${
          urgente ? 'text-bad' : 'text-paper'
        }`}
      >
        {segundos}
      </span>
    </div>
  )
}
