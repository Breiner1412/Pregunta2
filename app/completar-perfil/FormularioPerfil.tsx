'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Aviso, Boton, Campo, Tarjeta } from '@/components/ui'
import { NOMBRE_USUARIO_MAX, NOMBRE_USUARIO_MIN, PATRON_NOMBRE_USUARIO } from '@/lib/reglas'
import { crearClienteNavegador } from '@/lib/supabase/client'

const AYUDA = `${NOMBRE_USUARIO_MIN} a ${NOMBRE_USUARIO_MAX} letras, números o guion bajo (_), sin espacios.`

function validarNombre(nombre: string): string | null {
  if (nombre.length < NOMBRE_USUARIO_MIN || nombre.length > NOMBRE_USUARIO_MAX) {
    return `El nombre debe tener entre ${NOMBRE_USUARIO_MIN} y ${NOMBRE_USUARIO_MAX} caracteres.`
  }
  if (!PATRON_NOMBRE_USUARIO.test(nombre)) {
    return 'Solo letras, números y guion bajo (_), sin espacios.'
  }
  return null
}

// Errores de Postgres que el usuario puede corregir.
const MENSAJES_INSERT: Record<string, string> = {
  '23505': 'Ese nombre de usuario ya está en uso, elige otro.',
  '23514': `Ese nombre no es válido: ${AYUDA}`,
}

export function FormularioPerfil({ usuarioId, destino }: { usuarioId: string; destino: string }) {
  const router = useRouter()
  const [nombreUsuario, setNombreUsuario] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [error, setError] = useState('')

  async function guardar(e: React.FormEvent) {
    e.preventDefault()
    const nombreLimpio = nombreUsuario.trim()
    const invalido = validarNombre(nombreLimpio)
    setError(invalido ?? '')
    if (invalido) return

    setGuardando(true)
    // finally: el botón se vuelve a habilitar pase lo que pase (también si
    // falla la red), en vez de quedar bloqueado.
    try {
      const { error: insertError } = await crearClienteNavegador()
        .from('perfiles')
        .insert({ id: usuarioId, nombre_usuario: nombreLimpio })

      if (insertError) {
        setError(
          MENSAJES_INSERT[insertError.code] ??
            'Ocurrió un error al guardar tu perfil. Intenta de nuevo.'
        )
        return
      }
      router.replace(destino)
      // La cabecera (layout) vuelve a leer la sesión, ya con perfil.
      router.refresh()
    } catch {
      setError('Error de red al guardar tu perfil. Intenta de nuevo.')
    } finally {
      setGuardando(false)
    }
  }

  return (
    <Tarjeta>
      <form onSubmit={guardar} className="space-y-4">
        <Campo
          id="nombre-usuario"
          etiqueta="Nombre de usuario"
          type="text"
          autoComplete="username"
          required
          maxLength={NOMBRE_USUARIO_MAX}
          placeholder="TuNombreDeUsuario"
          value={nombreUsuario}
          onChange={(e) => setNombreUsuario(e.target.value)}
          ayuda={AYUDA}
          aria-invalid={error ? true : undefined}
        />
        <Boton type="submit" disabled={guardando} className="w-full">
          {guardando ? 'Guardando...' : 'Continuar'}
        </Boton>
        <Aviso tipo="error" className="text-center">
          {error}
        </Aviso>
      </form>
    </Tarjeta>
  )
}
