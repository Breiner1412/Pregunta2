import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  Ref,
  SelectHTMLAttributes,
} from 'react'

// Piezas de interfaz compartidas: un solo lugar para el estilo de botones,
// campos, tarjetas y avisos.

export type VarianteBoton = 'primario' | 'secundario' | 'ok' | 'peligro'

const BASE_BOTON =
  'inline-flex items-center justify-center gap-2 rounded-xl font-bold transition disabled:cursor-not-allowed disabled:opacity-50'

export type TamanoBoton = 'normal' | 'chico'

const TAMANOS_BOTON: Record<TamanoBoton, string> = {
  normal: 'p-3',
  chico: 'px-3 py-2 text-sm',
}

const VARIANTES_BOTON: Record<VarianteBoton, string> = {
  primario: 'bg-brand text-paper hover:brightness-110 shadow-[0_0_25px_-10px_rgba(255,61,113,0.6)]',
  secundario: 'border border-white/15 font-medium text-paper hover:bg-white/5',
  ok: 'bg-ok text-ink hover:brightness-110',
  peligro: 'bg-bad text-ink hover:brightness-110',
}

// También sirve para dar aspecto de botón a un <Link>.
export function clasesBoton(
  variante: VarianteBoton = 'primario',
  extra = '',
  tamano: TamanoBoton = 'normal'
): string {
  return `${BASE_BOTON} ${TAMANOS_BOTON[tamano]} ${VARIANTES_BOTON[variante]} ${extra}`.trim()
}

interface BotonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: VarianteBoton
  tamano?: TamanoBoton
  ref?: Ref<HTMLButtonElement>
}

export function Boton({
  variante = 'primario',
  tamano = 'normal',
  className = '',
  type = 'button',
  ...props
}: BotonProps) {
  return <button type={type} className={clasesBoton(variante, className, tamano)} {...props} />
}

const CLASE_CONTROL =
  'w-full rounded-xl border border-white/10 bg-ink p-3 text-paper transition placeholder:text-ink-soft focus:border-accent'

interface CampoProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string
  etiqueta: string
  ayuda?: string
}

// Input con su <label> visible: el placeholder solo no sirve de etiqueta
// (desaparece al escribir y los lectores de pantalla no siempre lo leen).
export function Campo({ id, etiqueta, ayuda, className = '', ...props }: CampoProps) {
  const idAyuda = ayuda ? `${id}-ayuda` : undefined
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-ink-soft">
        {etiqueta}
      </label>
      <input
        id={id}
        aria-describedby={idAyuda}
        className={`${CLASE_CONTROL} ${className}`}
        {...props}
      />
      {ayuda && (
        <p id={idAyuda} className="mt-1 text-xs text-ink-soft">
          {ayuda}
        </p>
      )}
    </div>
  )
}

interface SelectorProps extends SelectHTMLAttributes<HTMLSelectElement> {
  id: string
  etiqueta: string
}

export function Selector({ id, etiqueta, className = '', children, ...props }: SelectorProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-ink-soft">
        {etiqueta}
      </label>
      <select id={id} className={`${CLASE_CONTROL} ${className}`} {...props}>
        {children}
      </select>
    </div>
  )
}

interface TarjetaProps {
  children: ReactNode
  className?: string
  compacta?: boolean
}

export function Tarjeta({ children, className = '', compacta = false }: TarjetaProps) {
  const relleno = compacta ? 'p-4' : 'p-6'
  return (
    <div className={`rounded-2xl border border-white/5 bg-surface ${relleno} ${className}`}>
      {children}
    </div>
  )
}

type TipoAviso = 'error' | 'ok' | 'info'

const ESTILO_AVISO: Record<TipoAviso, string> = {
  error: 'text-bad',
  ok: 'text-ok',
  info: 'text-ink-soft',
}

// Los errores se anuncian enseguida (role=alert); el resto, cuando el
// lector de pantalla termina lo que está leyendo (role=status).
export function Aviso({
  tipo,
  children,
  className = '',
}: {
  tipo: TipoAviso
  children: ReactNode
  className?: string
}) {
  if (!children) return null
  return (
    <p
      role={tipo === 'error' ? 'alert' : 'status'}
      className={`text-sm ${ESTILO_AVISO[tipo]} ${className}`}
    >
      {children}
    </p>
  )
}

export function Cargando({ texto = 'Cargando...' }: { texto?: string }) {
  return (
    <p role="status" className="py-10 text-center font-mono text-sm text-ink-soft">
      {texto}
    </p>
  )
}
