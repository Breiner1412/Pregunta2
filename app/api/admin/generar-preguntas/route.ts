import { NextResponse } from 'next/server'
import { crearClienteAdmin } from '@/lib/supabase/admin'
import { verificarAdmin, type VerificacionAdmin } from '@/lib/admin'
import { env } from '@/lib/env'
import { generarJson } from '@/lib/ia/gemini'
import { extraerPreguntas } from '@/lib/ia/preguntas'
import { construirPrompt, SCHEMA_LOTE } from '@/lib/ia/prompt'
import { esquemaGenerarPreguntas, leerCuerpoValidado } from '@/lib/validacion'

// Cuántas preguntas existentes se le muestran a la IA para que no las repita.
const PREGUNTAS_EXISTENTES_EN_PROMPT = 40

const ERRORES_CUOTA: Record<string, { status: number; mensaje: string }> = {
  cuota_ia_agotada: { status: 429, mensaje: 'Llegaste al límite diario de generaciones con IA' },
  generacion_en_curso: {
    status: 409,
    mensaje: 'Ya hay una generación en curso para esta categoría',
  },
}

type ClienteSupabase = Extract<VerificacionAdmin, { ok: true }>['supabase']

interface ResultadoGeneracion {
  insertadas: number
  respuesta: NextResponse
}

function fallo(mensaje: string, status: number): ResultadoGeneracion {
  return { insertadas: 0, respuesta: NextResponse.json({ error: mensaje }, { status }) }
}

export async function POST(request: Request) {
  const verificacion = await verificarAdmin()
  if (!verificacion.ok) return verificacion.respuesta
  const { supabase, usuarioId } = verificacion

  const cuerpo = await leerCuerpoValidado(request, esquemaGenerarPreguntas)
  if (!cuerpo) {
    return NextResponse.json(
      { error: 'Datos inválidos: categoría, cantidad (1 a 25) y dificultad (1 a 5)' },
      { status: 400 }
    )
  }
  const { categoria_id: categoriaId, cantidad, dificultad } = cuerpo

  const { data: categoria } = await supabase
    .from('categorias')
    .select('nombre')
    .eq('id', categoriaId)
    .maybeSingle()

  if (!categoria) {
    return NextResponse.json({ error: 'Categoría no encontrada' }, { status: 404 })
  }

  // Reserva la cuota antes de llamar a la IA; se cierra pase lo que pase.
  const admin = crearClienteAdmin()
  const { data: usoId, error: errorCuota } = await admin.rpc('reservar_uso_ia', {
    p_usuario: usuarioId,
    p_categoria: categoriaId,
    p_cantidad: cantidad,
    // Cuántas generaciones puede lanzar cada admin por día (cuesta cuota de Gemini).
    p_limite_diario: env().IA_LIMITE_DIARIO,
  })

  if (errorCuota) {
    const conocido = ERRORES_CUOTA[errorCuota.message]
    if (conocido) {
      return NextResponse.json({ error: conocido.mensaje }, { status: conocido.status })
    }
    console.error('[generar-preguntas] reservar_uso_ia', errorCuota)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }

  let insertadas = 0
  try {
    const resultado = await generarYGuardar(
      supabase,
      categoriaId,
      categoria.nombre,
      cantidad,
      dificultad
    )
    insertadas = resultado.insertadas
    return resultado.respuesta
  } finally {
    const { error: errorCierre } = await admin.rpc('cerrar_uso_ia', {
      p_uso: usoId,
      p_insertadas: insertadas,
    })
    if (errorCierre) console.error('[generar-preguntas] cerrar_uso_ia', errorCierre)
  }
}

async function generarYGuardar(
  supabase: ClienteSupabase,
  categoriaId: string,
  nombreCategoria: string,
  cantidad: number,
  dificultad: number | undefined
): Promise<ResultadoGeneracion> {
  const { data: existentes } = await supabase
    .from('preguntas')
    .select('pregunta')
    .eq('categoria_id', categoriaId)
    .order('created_at', { ascending: false })
    .limit(PREGUNTAS_EXISTENTES_EN_PROMPT)

  const prompt = construirPrompt({
    cantidad,
    nombreCategoria,
    dificultad,
    existentes: (existentes ?? []).map((p) => p.pregunta),
  })

  const ia = await generarJson(prompt, SCHEMA_LOTE)
  if (!ia.ok) return fallo(ia.mensaje, ia.status)

  const extraidas = extraerPreguntas(ia.texto)
  if (!extraidas) return fallo('La IA devolvió JSON inválido', 502)

  const { generadas, validas } = extraidas
  if (validas.length === 0) return fallo('Ninguna pregunta generada pasó la validación', 502)

  const filas = validas.map((p) => ({
    categoria_id: categoriaId,
    pregunta: p.pregunta,
    opciones: p.opciones,
    respuesta_correcta: p.respuesta_correcta,
    dificultad: p.dificultad,
    generada_por_ia: true,
    revisada: false,
    activa: true,
  }))

  // Las preguntas que ya existen en la categoría se ignoran en vez de
  // hacer fallar todo el lote (índice único categoria_id + pregunta).
  const { data: nuevas, error: errorInsert } = await supabase
    .from('preguntas')
    .upsert(filas, { onConflict: 'categoria_id,pregunta', ignoreDuplicates: true })
    .select('id')

  if (errorInsert) {
    console.error('[generar-preguntas] insert', errorInsert)
    return fallo('No se pudieron guardar las preguntas', 500)
  }

  const insertadas = nuevas?.length ?? 0
  return {
    insertadas,
    respuesta: NextResponse.json({ insertadas, descartadas: generadas - insertadas }),
  }
}
