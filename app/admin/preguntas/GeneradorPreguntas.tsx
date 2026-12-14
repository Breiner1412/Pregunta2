'use client'

import { useState } from 'react'
import { Aviso, Boton, Campo, Selector, Tarjeta } from '@/components/ui'
import { MAX_PREGUNTAS_POR_GENERACION } from '@/lib/validacion'
import type { Categoria } from '@/types/game'

interface Props {
  categorias: Categoria[]
  onGeneradas: () => void
}

interface Mensaje {
  tipo: 'ok' | 'error'
  texto: string
}

const DIFICULTADES = [1, 2, 3, 4, 5]

export function GeneradorPreguntas({ categorias, onGeneradas }: Props) {
  const [categoriaId, setCategoriaId] = useState(categorias[0]?.id ?? '')
  const [cantidad, setCantidad] = useState(10)
  const [dificultad, setDificultad] = useState('') // '' = todas
  const [generando, setGenerando] = useState(false)
  const [mensaje, setMensaje] = useState<Mensaje | null>(null)

  async function generar(e: React.FormEvent) {
    e.preventDefault()
    if (!categoriaId) return
    setGenerando(true)
    setMensaje(null)

    try {
      const res = await fetch('/api/admin/generar-preguntas', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          categoria_id: categoriaId,
          cantidad,
          dificultad: dificultad ? Number(dificultad) : undefined,
        }),
      })
      const data: { error?: string; insertadas?: number; descartadas?: number } = await res
        .json()
        .catch(() => ({}))

      if (!res.ok) {
        setMensaje({ tipo: 'error', texto: `Error: ${data.error ?? `HTTP ${res.status}`}` })
        return
      }
      const descartadas = data.descartadas
        ? ` (${data.descartadas} descartadas por repetidas o inválidas)`
        : ''
      setMensaje({
        tipo: 'ok',
        texto: `Se generaron ${data.insertadas ?? 0} preguntas nuevas para revisar${descartadas}.`,
      })
      onGeneradas()
    } catch {
      setMensaje({ tipo: 'error', texto: 'Error de red al generar preguntas.' })
    } finally {
      setGenerando(false)
    }
  }

  return (
    <Tarjeta compacta className="mb-8">
      <form onSubmit={generar} className="space-y-3">
        <Selector
          id="generar-categoria"
          etiqueta="Categoría"
          value={categoriaId}
          onChange={(e) => setCategoriaId(e.target.value)}
        >
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </Selector>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="flex-1">
            <Campo
              id="generar-cantidad"
              etiqueta="Cantidad"
              type="number"
              min={1}
              max={MAX_PREGUNTAS_POR_GENERACION}
              required
              value={cantidad}
              onChange={(e) => setCantidad(Number(e.target.value))}
            />
          </div>
          <div className="flex-1">
            <Selector
              id="generar-dificultad"
              etiqueta="Dificultad"
              value={dificultad}
              onChange={(e) => setDificultad(e.target.value)}
            >
              <option value="">Todas (repartidas)</option>
              {DIFICULTADES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </Selector>
          </div>
        </div>

        <Boton type="submit" disabled={generando || !categoriaId} className="w-full">
          {generando ? 'Generando... (puede tardar hasta 45 s)' : 'Generar preguntas'}
        </Boton>

        {mensaje && <Aviso tipo={mensaje.tipo}>{mensaje.texto}</Aviso>}
      </form>
    </Tarjeta>
  )
}
