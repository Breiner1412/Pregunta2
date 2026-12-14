'use client'

import { useState } from 'react'
import { Aviso, Boton, Campo } from '@/components/ui'
import { PASSWORD_MIN } from '@/lib/reglas'
import { crearClienteNavegador } from '@/lib/supabase/client'

export function FormularioPassword() {
  const [password, setPassword] = useState('')
  const [password2, setPassword2] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')

  async function guardar(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setMensaje('')

    if (password.length < PASSWORD_MIN) {
      setError(`La contraseña debe tener al menos ${PASSWORD_MIN} caracteres.`)
      return
    }
    if (password !== password2) {
      setError('Las contraseñas no coinciden.')
      return
    }

    setGuardando(true)
    try {
      const { error: errorUpdate } = await crearClienteNavegador().auth.updateUser({ password })
      if (errorUpdate) {
        setError(`No se pudo guardar la contraseña: ${errorUpdate.message}`)
        return
      }
      setMensaje('Contraseña guardada. La próxima vez puedes entrar sin esperar el correo.')
      setPassword('')
      setPassword2('')
    } catch {
      setError('Error de red al guardar la contraseña. Intenta de nuevo.')
    } finally {
      setGuardando(false)
    }
  }

  return (
    <form onSubmit={guardar} className="space-y-3">
      <Campo
        id="password"
        etiqueta="Nueva contraseña"
        type="password"
        autoComplete="new-password"
        required
        minLength={PASSWORD_MIN}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        ayuda={`Mínimo ${PASSWORD_MIN} caracteres.`}
      />
      <Campo
        id="password2"
        etiqueta="Confirma la contraseña"
        type="password"
        autoComplete="new-password"
        required
        value={password2}
        onChange={(e) => setPassword2(e.target.value)}
      />
      <Boton type="submit" disabled={guardando} className="w-full">
        {guardando ? 'Guardando...' : 'Guardar contraseña'}
      </Boton>
      <Aviso tipo="error" className="text-center">
        {error}
      </Aviso>
      <Aviso tipo="ok" className="text-center">
        {mensaje}
      </Aviso>
    </form>
  )
}
