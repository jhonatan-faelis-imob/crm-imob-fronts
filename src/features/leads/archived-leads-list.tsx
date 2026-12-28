'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Archive, RotateCcw, Search, UserX } from 'lucide-react'
import { useState } from 'react'
import { EmptyState } from '@/components/ui/empty-state'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from '@/components/ui/toast'
import { invalidateMyDayQueries } from '@/features/meu-dia/invalidate-my-day-queries'
import { useDebouncedValue } from '@/lib/use-debounced-value'
import { pluralizar } from '@/lib/pluralizar'
import { leadsService } from '@/services/leads.service'
import type { ApiLead } from './api-mapper'

const dateFormatter = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })

/** Filtro "Arquivados" da tela de Leads: arquivados com Restaurar e os removidos (anonimizados), só marcados */
export function ArchivedLeadsList({ onBack }: { onBack: () => void }) {
  const queryClient = useQueryClient()
  const [term, setTerm] = useState('')
  const search = useDebouncedValue(term.trim(), 300)

  const { data, isLoading } = useQuery<{ data: ApiLead[] }>({
    queryKey: ['leads', 'archived', search],
    queryFn: () => leadsService.findAll({ archived: 'true', limit: '100', ...(search && { search }) }),
  })
  const leads = data?.data ?? []

  const restore = useMutation({
    mutationFn: (id: string) => leadsService.restore(id),
    onSuccess: (_data, id) => {
      invalidateMyDayQueries(queryClient, id)
      toast.add({ title: 'Lead restaurado', description: 'Voltou para o funil. Tarefas antigas não foram recriadas.', type: 'success' })
    },
    onError: () => toast.add({ title: 'Não foi possível restaurar o lead', type: 'error' }),
  })

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          placeholder="Buscar arquivado por nome ou telefone"
          className="h-11 w-full rounded-[8px] border-[1.5px] border-line bg-paper pl-9 pr-3 text-base text-brand outline-none placeholder:text-muted-foreground focus:border-brand sm:h-auto sm:py-2 sm:text-sm"
        />
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-16 rounded-[16px]" />
          ))}
        </div>
      ) : leads.length === 0 ? (
        <EmptyState
          icon={<Archive className="h-6 w-6" />}
          title={search ? 'Nenhum arquivado encontrado' : 'Nenhum lead arquivado'}
          description={search ? 'Tente outro nome ou telefone.' : 'Leads arquivados aparecem aqui, com a opção de restaurar.'}
          action={{ label: 'Voltar para os leads ativos', onClick: onBack }}
        />
      ) : (
        <>
          <p className="text-sm text-muted-foreground">{pluralizar(leads.length, 'lead arquivado', 'leads arquivados')}</p>
          <ul className="space-y-2">
            {leads.map((lead) => {
              const removed = !!lead.anonymizedAt
              return (
                <li
                  key={lead.id}
                  className="flex items-center gap-3 rounded-[16px] border-[0.5px] border-line bg-paper p-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-medium text-brand">{lead.name}</p>
                      {removed && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FFEBEE] px-2 py-0.5 text-[11px] font-medium text-danger">
                          <UserX className="h-3 w-3" />
                          Removido
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {removed
                        ? `Dados pessoais apagados em ${dateFormatter.format(new Date(lead.anonymizedAt as string))}`
                        : `${lead.funnelStage?.name ?? lead.status} · ${lead.owner?.name ?? 'Sem responsável'} · arquivado ${dateFormatter.format(new Date(lead.updatedAt))}`}
                    </p>
                  </div>
                  {!removed && (
                    <button
                      type="button"
                      onClick={() => restore.mutate(lead.id)}
                      disabled={restore.isPending && restore.variables === lead.id}
                      className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-[8px] border-[1.5px] border-line px-3 text-sm font-medium text-brand transition-colors hover:bg-canvas disabled:opacity-60 sm:h-9"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Restaurar
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
        </>
      )}
    </div>
  )
}
