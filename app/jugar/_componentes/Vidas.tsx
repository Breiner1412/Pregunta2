import { VIDAS_INICIALES } from '@/lib/reglas'

function Corazon({ activo }: { activo: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`h-5 w-5 transition-colors ${activo ? 'text-brand' : 'text-white/15'}`}
      fill="currentColor"
    >
      <path d="M12 21s-6.7-4.35-9.33-8.2C.86 10.1 1.3 6.9 3.9 5.2 6.02 3.8 8.6 4.4 10 6.1L12 8.3l2-2.2c1.4-1.7 3.98-2.3 6.1-.9 2.6 1.7 3.04 4.9 1.23 7.6C18.7 16.65 12 21 12 21z" />
    </svg>
  )
}

export function Vidas({ vidas }: { vidas: number }) {
  return (
    <div role="img" aria-label={`Vidas: ${vidas} de ${VIDAS_INICIALES}`} className="flex gap-1">
      {Array.from({ length: VIDAS_INICIALES }, (_, i) => (
        <Corazon key={i} activo={i < vidas} />
      ))}
    </div>
  )
}
