import type { ReactNode } from 'react'
import { Globe } from 'lucide-react'

export const inputClassName =
  'w-full rounded-[12px] border-[1.5px] border-line bg-paper px-3 py-2.5 text-[15px] text-brand outline-none transition-colors placeholder:text-muted-foreground focus:border-brand'
export const labelClassName = 'mb-1.5 block text-[13px] font-medium text-brand'
export const errorClassName = 'mt-1 text-[12px] text-danger'

export function FormField({
  label,
  htmlFor,
  required,
  portal,
  error,
  fullWidth,
  children,
}: {
  label: string
  htmlFor: string
  /** Impede o salvamento: asterisco */
  required?: boolean
  /** Exigido só para publicar nos portais (não impede salvar): ícone discreto */
  portal?: boolean
  error?: string
  fullWidth?: boolean
  children: ReactNode
}) {
  return (
    <div className={fullWidth ? 'sm:col-span-2' : undefined}>
      <label htmlFor={htmlFor} className={labelClassName}>
        {label}
        {required && <span className="text-brand"> *</span>}
        {portal && !required && <PortalRequiredMark />}
      </label>
      {children}
      {error && <p className={errorClassName}>{error}</p>}
    </div>
  )
}

const PORTAL_REQUIRED_LABEL = 'Obrigatório para publicar nos portais'

export function PortalRequiredMark() {
  return (
    <span title={PORTAL_REQUIRED_LABEL} className="ml-1 inline-flex align-[-2px] text-muted-foreground">
      <Globe className="h-3 w-3" aria-hidden />
      <span className="sr-only">({PORTAL_REQUIRED_LABEL.toLowerCase()})</span>
    </span>
  )
}

/** Legenda dos dois marcadores, no topo do formulário */
export function RequiredLegend({ portal = true }: { portal?: boolean }) {
  return (
    <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
      <span>
        <span className="text-brand">*</span> obrigatório para salvar
      </span>
      {portal && (
        <span className="inline-flex items-center gap-1">
          <Globe className="h-3 w-3" aria-hidden /> obrigatório para publicar nos portais
        </span>
      )}
    </span>
  )
}

export function FieldGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{children}</div>
}
