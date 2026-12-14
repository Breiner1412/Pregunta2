'use client'

import { useEffect, useRef } from 'react'
import { Boton } from '@/components/ui'
import type { Categoria } from '@/types/game'
import { usePartida } from '../_partida/usePartida'
import { PantallaPregunta } from './PantallaPregunta'
import { PantallaResultado } from './PantallaResultado'
import { SeleccionCategoria } from './SeleccionCategoria'

export type EstadoSesion = 'invitado' | 'sin-perfil' | 'con-perfil'

interface Props {
  categorias: Categoria[]
  estadoSesion: EstadoSesion
  // Viene de /jugar?categoria=slug (accesos directos de la portada).
  categoriaInicialId: string | null
}

export function Juego({ categorias, estadoSesion, categoriaInicialId }: Props) {
  const { estado, iniciar, responder, siguiente, volver } = usePartida()
  const autoIniciadaRef = useRef(false)

  useEffect(() => {
    if (!categoriaInicialId || autoIniciadaRef.current) return
    autoIniciadaRef.current = true
    // Se quita ?categoria de la URL: al volver o recargar se ve la selección,
    // no otra partida que arranca sola.
    window.history.replaceState(null, '', '/jugar')
    iniciar(categoriaInicialId)
  }, [categoriaInicialId, iniciar])

  const nombreCategoria = categorias.find((c) => c.id === estado.categoriaId)?.nombre ?? 'Mezclado'

  if (estado.fase === 'jugando' && estado.pregunta) {
    return (
      <PantallaPregunta
        pregunta={estado.pregunta}
        nombreCategoria={nombreCategoria}
        numero={estado.numero}
        vidas={estado.vidas}
        puntaje={estado.puntaje}
        inicioPregunta={estado.inicioPregunta}
        revelacion={estado.revelacion}
        hayResultadoPendiente={estado.resultadoPendiente !== null}
        ocupado={estado.ocupado}
        error={estado.error}
        onResponder={responder}
        onSiguiente={siguiente}
      />
    )
  }

  if (estado.fase === 'sin-preguntas') {
    return (
      <div className="mx-auto w-full max-w-2xl p-6 text-center">
        <h1 className="mb-2 text-2xl font-bold">Sin preguntas todavía</h1>
        <p className="mb-6 text-ink-soft">
          {nombreCategoria} todavía no tiene preguntas aprobadas. Prueba otra categoría o el modo
          Mezclado.
        </p>
        <Boton onClick={volver}>Elegir otra categoría</Boton>
      </div>
    )
  }

  if (estado.fase === 'resultado' && estado.resultado) {
    return (
      <PantallaResultado
        resultado={estado.resultado}
        motivoFin={estado.motivoFin}
        nombreCategoria={nombreCategoria}
        estadoSesion={estadoSesion}
        ocupado={estado.ocupado}
        error={estado.error}
        onRepetir={() => iniciar(estado.categoriaId)}
        onElegirOtra={volver}
      />
    )
  }

  return (
    <SeleccionCategoria
      categorias={categorias}
      estadoSesion={estadoSesion}
      ocupado={estado.ocupado}
      error={estado.error}
      onElegir={iniciar}
    />
  )
}
