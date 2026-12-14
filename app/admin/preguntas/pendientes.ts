import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'
import type { ESQUEMA_DB } from '@/lib/supabase/esquema'
import { esquemaOpciones } from '@/lib/validacion'
import type { Pregunta } from '@/types/game'

type Cliente = SupabaseClient<Database, typeof ESQUEMA_DB>

// Preguntas generadas que esperan revisión. Sirve tanto para la carga
// inicial (servidor) como para recargar tras generar (navegador); en ambos
// casos RLS solo deja leer preguntas a un admin.
export async function consultarPendientes(supabase: Cliente): Promise<Pregunta[]> {
  const { data, error } = await supabase
    .from('preguntas')
    .select('id, categoria_id, pregunta, opciones, respuesta_correcta, dificultad')
    .eq('revisada', false)
    .order('created_at', { ascending: false })
  if (error) throw new Error(`No se pudieron leer las preguntas pendientes: ${error.message}`)

  // opciones llega como jsonb: solo se muestran las filas con 4 textos.
  return data.flatMap((fila) => {
    const opciones = esquemaOpciones.safeParse(fila.opciones)
    return opciones.success ? [{ ...fila, opciones: opciones.data }] : []
  })
}
