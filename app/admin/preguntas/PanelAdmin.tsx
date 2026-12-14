'use client'

import { useState } from 'react'
import { Aviso } from '@/components/ui'
import { crearClienteNavegador } from '@/lib/supabase/client'
import type { Categoria, Pregunta } from '@/types/game'
import { GeneradorPreguntas } from './GeneradorPreguntas'
import { consultarPendientes } from './pendientes'
import { TarjetaPendiente, type CorreccionPregunta } from './TarjetaPendiente'

interface Props {
  categorias: Categoria[]
  pendientesIniciales: Pregunta[]
}

async function mensajeDeError(res: Response): Promise<string> {
  const data: { error?: string } | null = await res.json().catch(() => null)
  return data?.error ?? `error ${res.status}`
}

export function PanelAdmin({ categorias, pendientesIniciales }: Props) {
  const [pendientes, setPendientes] = useState(pendientesIniciales)
  const [errorRevision, setErrorRevision] = useState('')

  async function recargarPendientes() {
    try {
      setPendientes(await consultarPendientes(crearClienteNavegador()))
    } catch {
      setErrorRevision(
        'Se generaron preguntas, pero no se pudo recargar la lista. Recarga la página.'
      )
    }
  }

  // Aprobar y rechazar pasan por el servidor, que vuelve a verificar el rol.
  // La pregunta solo se quita de la lista si el servidor confirmó el cambio.
  // Devuelve true si salió bien.
  async function revisar(id: string, metodo: 'PATCH' | 'DELETE', correccion?: CorreccionPregunta) {
    const accion = metodo === 'PATCH' ? 'aprobar' : 'rechazar'
    setErrorRevision('')
    try {
      const res = await fetch(`/api/admin/preguntas/${id}`, {
        method: metodo,
        ...(correccion && {
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(correccion),
        }),
      })
      if (!res.ok) {
        setErrorRevision(`No se pudo ${accion} la pregunta: ${await mensajeDeError(res)}`)
        return false
      }
      setPendientes((prev) => prev.filter((p) => p.id !== id))
      return true
    } catch {
      setErrorRevision(`Error de red al ${accion} la pregunta.`)
      return false
    }
  }

  const nombreCategoria = (id: string | null) =>
    categorias.find((c) => c.id === id)?.nombre ?? '???'

  return (
    <>
      <GeneradorPreguntas categorias={categorias} onGeneradas={recargarPendientes} />

      <h2 className="mb-4 text-xl font-bold">
        Pendientes de revisión {pendientes.length > 0 && `(${pendientes.length})`}
      </h2>

      <Aviso tipo="error" className="mb-4">
        {errorRevision}
      </Aviso>

      {pendientes.length === 0 ? (
        <p className="text-ink-soft">No hay preguntas pendientes de revisión.</p>
      ) : (
        <ul className="space-y-4">
          {pendientes.map((p) => (
            <li key={p.id}>
              <TarjetaPendiente
                pregunta={p}
                nombreCategoria={nombreCategoria(p.categoria_id)}
                onAprobar={(correccion) => revisar(p.id, 'PATCH', correccion)}
                onRechazar={() => revisar(p.id, 'DELETE')}
              />
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
