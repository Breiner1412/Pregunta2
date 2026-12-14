import { NextResponse } from 'next/server'
import { verificarAdmin } from '@/lib/admin'
import { esquemaAprobarPregunta, esquemaUuid } from '@/lib/validacion'

type Contexto = { params: Promise<{ id: string }> }

async function leerId(contexto: Contexto): Promise<string | null> {
  const { id } = await contexto.params
  return esquemaUuid.safeParse(id).success ? id : null
}

// Cuerpo opcional: vacío = aprobar tal cual; con campos = aprobar corregida.
// Devuelve null si el cuerpo existe pero no es válido.
async function leerCorrecciones(request: Request) {
  const texto = await request.text()
  if (!texto.trim()) return {}
  try {
    const resultado = esquemaAprobarPregunta.safeParse(JSON.parse(texto))
    return resultado.success ? resultado.data : null
  } catch {
    return null
  }
}

// Aprueba una pendiente (opcionalmente corrigiéndola): pasa a la rotación del juego.
export async function PATCH(request: Request, contexto: Contexto) {
  const admin = await verificarAdmin()
  if (!admin.ok) return admin.respuesta

  const id = await leerId(contexto)
  if (!id) return NextResponse.json({ error: 'Id inválido' }, { status: 400 })

  const correcciones = await leerCorrecciones(request)
  if (!correcciones) {
    return NextResponse.json(
      { error: 'Corrección inválida: 4 opciones distintas, respuesta 0 a 3 y dificultad 1 a 5' },
      { status: 400 }
    )
  }

  const { data, error } = await admin.supabase
    .from('preguntas')
    .update({ ...correcciones, revisada: true })
    .eq('id', id)
    .select('id')

  if (error) {
    // 23505: la corrección dejó la pregunta igual a otra de la categoría.
    if (error.code === '23505') {
      return NextResponse.json(
        { error: 'Ya existe una pregunta igual en esa categoría' },
        { status: 409 }
      )
    }
    console.error('[aprobar-pregunta]', error)
    return NextResponse.json({ error: 'No se pudo aprobar la pregunta' }, { status: 500 })
  }
  if (!data?.length) return NextResponse.json({ error: 'Pregunta no encontrada' }, { status: 404 })

  return NextResponse.json({ ok: true })
}

// Rechaza (borra) una pregunta.
export async function DELETE(_request: Request, contexto: Contexto) {
  const admin = await verificarAdmin()
  if (!admin.ok) return admin.respuesta

  const id = await leerId(contexto)
  if (!id) return NextResponse.json({ error: 'Id inválido' }, { status: 400 })

  const { data, error } = await admin.supabase.from('preguntas').delete().eq('id', id).select('id')

  if (error) {
    console.error('[rechazar-pregunta]', error)
    return NextResponse.json({ error: 'No se pudo rechazar la pregunta' }, { status: 500 })
  }
  if (!data?.length) return NextResponse.json({ error: 'Pregunta no encontrada' }, { status: 404 })

  return NextResponse.json({ ok: true })
}
