import { cn } from '@/lib/utils'
import { formatMissingFields } from '@/lib/missing-fields'

/** Linha discreta ao lado do Salvar desabilitado, com os rótulos dos campos que faltam. Some quando não falta nada */
export function MissingFieldsHint({ labels, className }: { labels: string[]; className?: string }) {
  const text = formatMissingFields(labels)
  if (!text) return null
  return (
    <p role="status" aria-live="polite" className={cn('text-xs text-muted-foreground', className)}>
      {text}
    </p>
  )
}
