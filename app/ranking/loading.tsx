const FILAS_ESQUELETO = 8

// Esqueleto con la forma del ranking mientras llega la categoría elegida.
export default function CargandoRanking() {
  return (
    <div className="mx-auto w-full max-w-xl p-6" aria-busy="true">
      <p role="status" className="sr-only">
        Cargando ranking...
      </p>
      <div className="mb-4 h-9 w-40 animate-pulse rounded-lg bg-surface" />
      <div className="mb-6 flex gap-2">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-9 w-24 animate-pulse rounded-full bg-surface" />
        ))}
      </div>
      <div className="space-y-2">
        {Array.from({ length: FILAS_ESQUELETO }, (_, i) => (
          <div
            key={i}
            className="h-[62px] animate-pulse rounded-xl border border-white/5 bg-surface"
          />
        ))}
      </div>
    </div>
  )
}
