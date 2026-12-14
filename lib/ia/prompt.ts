// Prompt y schema de salida para generar un lote de preguntas.

export const NIVEL_DESCRIPCION: Record<number, string> = {
  1: 'muy fácil, la mayoría de la gente lo sabe',
  2: 'fácil, conocimiento común',
  3: 'intermedio, para gente con interés en el tema',
  4: 'difícil, para fans dedicados',
  5: 'muy difícil, conocimiento de nicho o experto',
}

export interface DatosPrompt {
  cantidad: number
  nombreCategoria: string
  // undefined = repartidas entre los 5 niveles.
  dificultad: number | undefined
  // Preguntas ya guardadas en la categoría, para que no las repita.
  existentes: string[]
}

export function construirPrompt({
  cantidad,
  nombreCategoria,
  dificultad,
  existentes,
}: DatosPrompt): string {
  const instruccionDificultad =
    dificultad && NIVEL_DESCRIPCION[dificultad]
      ? `Todas las preguntas deben ser de dificultad ${dificultad} (${NIVEL_DESCRIPCION[dificultad]}).`
      : 'Distribuye las preguntas de forma pareja entre los 5 niveles de dificultad.'

  const escala = [1, 2, 3, 4, 5].map((n) => `${n}=${NIVEL_DESCRIPCION[n]}`).join(', ')
  const listaExistentes = existentes.map((p) => `  - ${p}`).join('\n') || '  (ninguna todavía)'

  return `Genera exactamente ${cantidad} preguntas de trivia en español sobre "${nombreCategoria}" para un juego de trivias.

Reglas:
- Español neutro, preguntas claras y sin ambigüedad.
- Cada pregunta tiene exactamente 4 opciones, solo una correcta.
- Las opciones incorrectas deben ser creíbles, no absurdas ni obviamente falsas.
- Los datos deben ser correctos y verificables. Si no estás seguro de un dato, no lo uses.
- Escala de dificultad (1 a 5): ${escala}.
- ${instruccionDificultad}
- No repitas ninguna de estas preguntas ya existentes en la categoría:
${listaExistentes}`
}

// Schema de salida que la API de Gemini garantiza (responseSchema).
export const SCHEMA_LOTE = {
  type: 'object',
  properties: {
    preguntas: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          pregunta: { type: 'string' },
          opciones: { type: 'array', items: { type: 'string' } },
          respuesta_correcta: { type: 'integer' },
          dificultad: { type: 'integer' },
        },
        required: ['pregunta', 'opciones', 'respuesta_correcta', 'dificultad'],
      },
    },
  },
  required: ['preguntas'],
} as const
