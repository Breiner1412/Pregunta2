import Link from 'next/link'
import { clasesBoton } from '@/components/ui'

export default function NoEncontrada() {
  return (
    <div className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center p-6 text-center">
      <p className="mb-2 font-mono text-sm tracking-[0.3em] text-accent">404</p>
      <h1 className="mb-2 text-2xl font-bold">Esta página no existe</h1>
      <p className="mb-6 text-ink-soft">
        Quizás el enlace está mal escrito o ya no está disponible.
      </p>
      <Link href="/jugar" className={clasesBoton()}>
        Ir a jugar
      </Link>
    </div>
  )
}
