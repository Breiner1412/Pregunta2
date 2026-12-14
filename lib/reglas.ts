// Reglas del juego que el navegador necesita para dibujar la partida.
// La fuente de verdad es la base (supabase/schema.sql): c_duracion_ms en
// responder_pregunta y el default/check de trivia.partidas.vidas. Si se
// cambian allí, hay que cambiarlas aquí también.

export const DURACION_PREGUNTA_MS = 15_000
export const VIDAS_INICIALES = 3

// Desde cuántos segundos restantes el temporizador se pinta como urgente.
export const SEGUNDOS_URGENTES = 5

export const NOMBRE_USUARIO_MIN = 3
export const NOMBRE_USUARIO_MAX = 20
export const PATRON_NOMBRE_USUARIO = /^[a-zA-Z0-9_]+$/

export const PASSWORD_MIN = 6
