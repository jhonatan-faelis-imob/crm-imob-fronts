'use client'

import { InfoHint } from '@/components/ui/info-hint'
import { Skeleton } from '@/components/ui/skeleton'
import type { ContactActivity } from '@/services/reports.service'

const percentFormatter = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })

export function ContactActivityCards({ data, isLoading }: { data: ContactActivity | undefined; isLoading: boolean }) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {Array.from({ length: 2 }).map((_, index) => (
          <Skeleton key={index} className="h-28 rounded-[16px]" />
        ))}
      </div>
    )
  }
  if (!data) return null

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="rounded-[16px] border-[0.5px] border-line bg-paper p-5">
        <div className="flex items-center gap-1">
          <p className="text-[13px] text-muted-foreground">Interações registradas</p>
          <InfoHint label="Como as interações são contadas">
            Tudo o que foi registrado na timeline dos leads no período: ligações, WhatsApp, e-mails, visitas,
            reuniões e anotações manuais.
          </InfoHint>
        </div>
        <p className="mt-1 text-[28px] font-semibold text-brand">{data.interactions}</p>
      </div>

      <div className="rounded-[16px] border-[0.5px] border-line bg-paper p-5">
        <div className="flex items-center gap-1">
          <p className="text-[13px] text-muted-foreground">Taxa de contato</p>
          <InfoHint label="Fórmula da taxa de contato">
            <span className="font-medium">Leads com ao menos uma interação no período ÷ leads ativos no período.</span>
            <br />
            Lead ativo: não arquivado e cadastrado até o fim do período.
          </InfoHint>
        </div>
        <p className="mt-1 text-[28px] font-semibold text-brand">{percentFormatter.format(data.contactRate)}%</p>
        <p className="text-xs text-muted-foreground">
          {data.contactedLeads} de {data.activeLeads} lead{data.activeLeads === 1 ? '' : 's'} ativo
          {data.activeLeads === 1 ? '' : 's'}
        </p>
      </div>
    </div>
  )
}
