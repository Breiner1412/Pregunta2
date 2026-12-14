'use client'

import { useCallback, useReducer, useRef } from 'react'
import type { z } from 'zod'
import {
  esquemaPartidaIniciada,
  esquemaPasoPartida,
  esquemaRespuestaVerificada,
} from '@/lib/validacion'
import { ESTADO_INICIAL, reducirPartida } from './estado'

// POST con cuerpo JSON; valida la respuesta contra `esquema` en vez de
// confiar en un cast.
async function pedir<T extends z.ZodType>(
  url: string,
  cuerpo: unknown,
  esquema: T
): Promise<z.infer<T>> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(cuerpo),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return esquema.parse(await res.json())
}

// Conecta el reducer con las rutas de app/api/partida.
export function usePartida() {
  const [estado, despachar] = useReducer(reducirPartida, ESTADO_INICIAL)
  // El estado `ocupado` se actualiza en el próximo render; el ref corta en
  // seco un segundo clic (o el temporizador) que llegue antes.
  const ocupadoRef = useRef(false)

  const ejecutar = useCallback(async (tarea: () => Promise<void>, mensajeError: string) => {
    if (ocupadoRef.current) return
    ocupadoRef.current = true
    despachar({ tipo: 'solicitud' })
    try {
      await tarea()
    } catch (error) {
      console.error(error)
      despachar({ tipo: 'fallo', mensaje: mensajeError })
    } finally {
      ocupadoRef.current = false
    }
  }, [])

  const iniciar = useCallback(
    (categoriaId: string | null) =>
      ejecutar(async () => {
        const partida = await pedir(
          '/api/partida',
          { categoria_id: categoriaId },
          esquemaPartidaIniciada
        )
        despachar({
          tipo: 'partida-iniciada',
          partidaId: partida.partida_id,
          categoriaId,
          paso: partida,
          ahora: Date.now(),
        })
      }, 'No se pudo iniciar la partida. Intenta de nuevo.'),
    [ejecutar]
  )

  const { partidaId, pregunta, revelacion, resultadoPendiente } = estado

  // indice null = se acabó el tiempo.
  const responder = useCallback(
    (indice: number | null) => {
      if (!partidaId || !pregunta || revelacion) return
      return ejecutar(async () => {
        const verificada = await pedir(
          '/api/partida/responder',
          { partida_id: partidaId, pregunta_id: pregunta.id, respuesta_dada: indice },
          esquemaRespuestaVerificada
        )
        despachar({ tipo: 'respuesta', elegida: indice, verificada })
        // Si falla, no se descuenta ninguna vida: la pregunta sigue en juego
        // en el servidor y el jugador puede volver a tocar una opción.
      }, 'No se pudo verificar tu respuesta. Toca una opción para reintentar.')
    },
    [ejecutar, partidaId, pregunta, revelacion]
  )

  const siguiente = useCallback(() => {
    if (resultadoPendiente) {
      despachar({ tipo: 'ver-resultado' })
      return
    }
    if (!partidaId) return
    return ejecutar(async () => {
      const paso = await pedir(
        '/api/partida/siguiente',
        { partida_id: partidaId },
        esquemaPasoPartida
      )
      despachar({ tipo: 'paso', paso, ahora: Date.now() })
    }, 'No se pudo cargar la siguiente pregunta. Intenta de nuevo.')
  }, [ejecutar, partidaId, resultadoPendiente])

  const volver = useCallback(() => despachar({ tipo: 'volver' }), [])

  return { estado, iniciar, responder, siguiente, volver }
}
