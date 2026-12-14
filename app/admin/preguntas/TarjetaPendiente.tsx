'use client'

import { useId, useState } from 'react'
import { Boton, Tarjeta } from '@/components/ui'
import type { Pregunta } from '@/types/game'

export interface CorreccionPregunta {
  pregunta: string
  opciones: string[]
  respuesta_correcta: number
  dificultad: number
}

interface Props {
  pregunta: Pregunta
  nombreCategoria: string
  // Devuelven true si el servidor confirmó el cambio.
  onAprobar: (correccion?: CorreccionPregunta) => Promise<boolean>
  onRechazar: () => Promise<boolean>
}

const DIFICULTADES = [1, 2, 3, 4, 5]
const CLASE_CONTROL =
  'w-full rounded-lg border border-white/10 bg-ink p-2 text-sm text-paper focus:border-accent'

function Vista({ pregunta }: { pregunta: Pregunta }) {
  return (
    <>
      <p className="mb-3 font-medium">{pregunta.pregunta}</p>
      <ul className="mb-3 grid gap-1">
        {pregunta.opciones.map((o, idx) => {
          const correcta = idx === pregunta.respuesta_correcta
          return (
            <li
              key={idx}
              className={`rounded-lg p-2 text-sm ${
                correcta
                  ? 'border border-ok/30 bg-ok/15 font-medium text-ok'
                  : 'bg-ink text-ink-soft'
              }`}
            >
              {correcta && <span aria-hidden="true">✓ </span>}
              {o}
              {correcta && <span className="sr-only"> (respuesta correcta)</span>}
            </li>
          )
        })}
      </ul>
    </>
  )
}

function Editor({
  borrador,
  onCambiar,
}: {
  borrador: CorreccionPregunta
  onCambiar: (borrador: CorreccionPregunta) => void
}) {
  const id = useId()
  const cambiarOpcion = (indice: number, texto: string) =>
    onCambiar({
      ...borrador,
      opciones: borrador.opciones.map((o, i) => (i === indice ? texto : o)),
    })

  return (
    <div className="mb-3 space-y-3">
      <div>
        <label htmlFor={`${id}-pregunta`} className="mb-1 block text-xs text-ink-soft">
          Pregunta
        </label>
        <textarea
          id={`${id}-pregunta`}
          rows={2}
          maxLength={300}
          value={borrador.pregunta}
          onChange={(e) => onCambiar({ ...borrador, pregunta: e.target.value })}
          className={CLASE_CONTROL}
        />
      </div>

      <fieldset>
        <legend className="mb-1 text-xs text-ink-soft">Opciones (marca la correcta)</legend>
        <div className="grid gap-2">
          {borrador.opciones.map((o, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="radio"
                name={`${id}-correcta`}
                aria-label={`Opción ${idx + 1} es la correcta`}
                checked={borrador.respuesta_correcta === idx}
                onChange={() => onCambiar({ ...borrador, respuesta_correcta: idx })}
                className="h-4 w-4 accent-[var(--color-ok)]"
              />
              <input
                type="text"
                aria-label={`Opción ${idx + 1}`}
                maxLength={150}
                value={o}
                onChange={(e) => cambiarOpcion(idx, e.target.value)}
                className={CLASE_CONTROL}
              />
            </div>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor={`${id}-dificultad`} className="mb-1 block text-xs text-ink-soft">
          Dificultad
        </label>
        <select
          id={`${id}-dificultad`}
          value={borrador.dificultad}
          onChange={(e) => onCambiar({ ...borrador, dificultad: Number(e.target.value) })}
          className={CLASE_CONTROL}
        >
          {DIFICULTADES.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}

function aBorrador(p: Pregunta): CorreccionPregunta {
  return {
    pregunta: p.pregunta,
    opciones: p.opciones,
    respuesta_correcta: p.respuesta_correcta,
    dificultad: p.dificultad,
  }
}

export function TarjetaPendiente({ pregunta, nombreCategoria, onAprobar, onRechazar }: Props) {
  const [borrador, setBorrador] = useState<CorreccionPregunta | null>(null)
  const [procesando, setProcesando] = useState(false)

  async function ejecutar(accion: () => Promise<boolean>) {
    setProcesando(true)
    const ok = await accion()
    // Si salió bien la tarjeta desaparece; si no, se vuelve a habilitar.
    if (!ok) setProcesando(false)
  }

  function rechazar() {
    if (!window.confirm('¿Rechazar y borrar esta pregunta? No se puede deshacer.')) return
    ejecutar(onRechazar)
  }

  const editando = borrador !== null

  return (
    <Tarjeta compacta>
      <p className="mb-2 font-mono text-xs text-ink-soft">
        {nombreCategoria} · dif. {pregunta.dificultad}
      </p>

      {editando ? (
        <Editor borrador={borrador} onCambiar={setBorrador} />
      ) : (
        <Vista pregunta={pregunta} />
      )}

      <div className="flex flex-wrap gap-2">
        <Boton
          variante="ok"
          disabled={procesando}
          onClick={() => ejecutar(() => onAprobar(borrador ?? undefined))}
          tamano="chico"
          className="flex-1"
        >
          {editando ? '✓ Guardar y aprobar' : '✓ Aprobar'}
        </Boton>
        <Boton
          variante="secundario"
          disabled={procesando}
          onClick={() => setBorrador(editando ? null : aBorrador(pregunta))}
          tamano="chico"
          className="flex-1"
        >
          {editando ? 'Cancelar edición' : '✎ Editar'}
        </Boton>
        <Boton
          variante="peligro"
          disabled={procesando}
          onClick={rechazar}
          tamano="chico"
          className="flex-1"
        >
          ✕ Rechazar
        </Boton>
      </div>
    </Tarjeta>
  )
}
