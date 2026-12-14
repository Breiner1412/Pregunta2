import Link from 'next/link'
import { unstable_rethrow } from 'next/navigation'
import { clasesBoton } from '@/components/ui'
import { obtenerCategoriasActivas } from '@/lib/consultas'
import { DURACION_PREGUNTA_MS, VIDAS_INICIALES } from '@/lib/reglas'
import type { Categoria } from '@/types/game'

// La portada no debe caerse si la base falla: sin categorías, solo se
// omiten los accesos directos.
async function categoriasOVacio(): Promise<Categoria[]> {
  try {
    return await obtenerCategoriasActivas()
  } catch (error) {
    unstable_rethrow(error)
    console.error('[portada]', error)
    return []
  }
}

export default async function Home() {
  const categorias = await categoriasOVacio()

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
      <div className="max-w-lg">
        <p className="mb-4 font-mono text-xs uppercase tracking-[0.3em] text-accent">
          {DURACION_PREGUNTA_MS / 1000}s por pregunta · {VIDAS_INICIALES} vidas · sin límite
        </p>
        <h1 className="mb-4 font-display text-4xl leading-tight text-paper [text-shadow:0_0_35px_rgba(255,61,113,0.35)] sm:text-5xl">
          ANIME
          <br />
          TRIVIA
        </h1>
        <p className="mb-8 text-ink-soft">
          Preguntas de anime, manga y cultura geek — potenciadas por IA, cada vez más difíciles,
          cada vez más nuevas.
        </p>

        <div className="mx-auto mb-10 flex w-full max-w-xs flex-col gap-3">
          <Link href="/jugar" className={clasesBoton('primario')}>
            ▶ Jugar ahora
          </Link>
          <Link href="/ranking" className={clasesBoton('secundario')}>
            🏆 Ver ranking
          </Link>
        </div>

        {categorias.length > 0 && (
          <section aria-labelledby="titulo-categorias">
            <h2
              id="titulo-categorias"
              className="mb-3 font-mono text-xs uppercase tracking-widest text-ink-soft"
            >
              O empieza directo en una categoría
            </h2>
            <ul className="flex flex-wrap justify-center gap-2">
              {categorias.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/jugar?categoria=${encodeURIComponent(c.slug)}`}
                    className="block rounded-full border border-white/10 px-3 py-1 font-mono text-xs uppercase tracking-wide text-ink-soft transition hover:border-accent/60 hover:text-paper"
                  >
                    {c.nombre}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  )
}
