'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Aviso, Boton, Campo, Tarjeta } from '@/components/ui'
import { crearClienteNavegador } from '@/lib/supabase/client'
import { urlDelSitio } from '@/lib/sitio'

type Modo = 'magic' | 'password'

const MODOS: { valor: Modo; etiqueta: string; descripcion: string }[] = [
  {
    valor: 'magic',
    etiqueta: 'Link mágico',
    descripcion: 'Te enviamos un link a tu correo, sin contraseña.',
  },
  {
    valor: 'password',
    etiqueta: 'Contraseña',
    descripcion: 'Entra directo, sin esperar el correo.',
  },
]

// [en reposo, cargando]
const TEXTO_BOTON: Record<Modo, [string, string]> = {
  magic: ['Enviar link mágico', 'Enviando...'],
  password: ['Iniciar sesión', 'Entrando...'],
}

function SelectorModo({ modo, onCambiar }: { modo: Modo; onCambiar: (modo: Modo) => void }) {
  return (
    <div
      role="radiogroup"
      aria-label="Forma de iniciar sesión"
      className="mb-6 flex overflow-hidden rounded-xl border border-white/10"
    >
      {MODOS.map((m) => (
        <button
          key={m.valor}
          type="button"
          role="radio"
          aria-checked={modo === m.valor}
          onClick={() => onCambiar(m.valor)}
          className={`flex-1 p-2 text-sm font-medium transition ${
            modo === m.valor ? 'bg-brand text-paper' : 'text-ink-soft hover:text-paper'
          }`}
        >
          {m.etiqueta}
        </button>
      ))}
    </div>
  )
}

export function FormularioLogin({ errorInicial }: { errorInicial: string }) {
  const router = useRouter()
  const [modo, setModo] = useState<Modo>('magic')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [enviado, setEnviado] = useState(false)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState(errorInicial)

  function cambiarModo(nuevo: Modo) {
    setModo(nuevo)
    setError('')
  }

  async function enviarMagicLink() {
    const { error } = await crearClienteNavegador().auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${urlDelSitio(window.location.origin)}/auth/callback` },
    })
    if (error) {
      setError('No se pudo enviar el link. Intenta de nuevo.')
      return
    }
    setEnviado(true)
  }

  async function entrarConContrasena() {
    const supabase = crearClienteNavegador()
    const { error, data } = await supabase.auth.signInWithPassword({ email, password })
    if (error || !data.user) {
      setError(
        'Correo o contraseña incorrectos. Si aún no configuraste una contraseña, usa "Link mágico".'
      )
      return
    }
    const { data: perfil } = await supabase
      .from('perfiles')
      .select('id')
      .eq('id', data.user.id)
      .maybeSingle()
    router.replace(perfil ? '/jugar' : '/completar-perfil')
    // La cabecera (layout) vuelve a leer la sesión.
    router.refresh()
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault()
    setCargando(true)
    setError('')
    try {
      await (modo === 'magic' ? enviarMagicLink() : entrarConContrasena())
    } catch {
      setError('Error de red. Revisa tu conexión e intenta de nuevo.')
    } finally {
      setCargando(false)
    }
  }

  if (enviado) {
    return (
      <Tarjeta className="text-center">
        <h2 className="mb-4 text-2xl font-bold">📧 Revisa tu correo</h2>
        <p role="status" className="text-ink-soft">
          Te enviamos un link mágico a <strong className="text-paper">{email}</strong>. Ábrelo desde
          este mismo dispositivo para iniciar sesión.
        </p>
        <button
          type="button"
          onClick={() => setEnviado(false)}
          className="mt-4 text-sm text-accent hover:underline"
        >
          Usar otro correo
        </button>
      </Tarjeta>
    )
  }

  const actual = MODOS.find((m) => m.valor === modo)!
  const textoBoton = TEXTO_BOTON[modo][cargando ? 1 : 0]

  return (
    <Tarjeta>
      <SelectorModo modo={modo} onCambiar={cambiarModo} />
      <p className="mb-6 text-center text-sm text-ink-soft">{actual.descripcion}</p>

      <form onSubmit={enviar} className="space-y-4">
        <Campo
          id="email"
          etiqueta="Correo"
          type="email"
          autoComplete="email"
          required
          placeholder="tu@correo.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        {modo === 'password' && (
          <Campo
            id="password"
            etiqueta="Contraseña"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        )}
        <Boton type="submit" disabled={cargando} className="w-full">
          {textoBoton}
        </Boton>
      </form>

      {modo === 'password' && (
        <p className="mt-3 text-center text-xs text-ink-soft">
          ¿No configuraste contraseña todavía? Entra con &quot;Link mágico&quot; y configúrala luego
          en tu cuenta.
        </p>
      )}

      <Aviso tipo="error" className="mt-4 text-center">
        {error}
      </Aviso>
    </Tarjeta>
  )
}
