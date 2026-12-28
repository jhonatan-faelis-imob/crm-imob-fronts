import { CalendarX2 } from 'lucide-react'
import { mensagemDiaNaoUtil, verificarDiaNaoUtil } from '@/lib/feriados'
import { cn } from '@/lib/utils'

/**
 * Faixa âmbar abaixo de um campo de data quando ela cai em sábado, domingo ou feriado nacional.
 * Só aviso: não bloqueia nada (corretor trabalha em plantão). Some sozinha quando a data volta a ser dia útil.
 */
export function NonBusinessDayWarning({
  date,
  className,
}: {
  /** Date local ou texto AAAA-MM-DD / AAAA-MM-DDTHH:mm */
  date: Date | string | null | undefined
  className?: string
}) {
  const result = verificarDiaNaoUtil(date)
  if (!result) return null
  return (
    <p
      role="status"
      className={cn(
        'mt-1.5 flex items-start gap-1.5 rounded-[8px] bg-[#FFF3E0] px-2.5 py-1.5 text-[12px] font-medium text-warning',
        className,
      )}
    >
      <CalendarX2 className="mt-px h-3.5 w-3.5 shrink-0" />
      {mensagemDiaNaoUtil(result)}
    </p>
  )
}
