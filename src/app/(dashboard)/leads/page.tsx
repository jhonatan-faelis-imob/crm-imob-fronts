'use client'

import { useEffect, useState } from 'react'
import { Archive, Columns3, List, Plus, SquareKanban, Users, Workflow, Zap } from 'lucide-react'
import Link from 'next/link'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/ui/empty-state'
import { hasActiveFilters } from '@/features/leads/lead-filters'
import { toast } from '@/components/ui/toast'
import { canManageCadences } from '@/features/cadencias/constants'
import { canManageFunnel } from '@/features/funil/constants'
import { invalidateMyDayQueries } from '@/features/meu-dia/invalidate-my-day-queries'
import { FiltersBar, defaultLeadFilters, type LeadFilters } from '@/features/leads/filters-bar'
import { formatVgv, KanbanBoard } from '@/features/leads/components/kanban-board'
import { PendingSalesBanner } from '@/features/leads/components/pending-sales-banner'
import { LeadsListView } from '@/features/leads/list-view'
import { ArchivedLeadsList } from '@/features/leads/archived-leads-list'
import { NewLeadDialog, type LeadFormInitialValues } from '@/features/leads/new-lead-dialog'
import { createdLeadToastTitle } from '@/features/leads/created-lead-toast'
import { toCurrencyMaskValue } from '@/features/leads/lead-form/from-lead'
import { useSimulationDraftStore } from '@/features/simulador/simulation-draft-store'
import { useQuickLeadStore } from '@/features/leads/quick-lead/quick-lead-store'
import {
  buildLeadsQueryParams,
  mapApiLeadToLead,
  parseCurrency,
  mapFormValuesToCreateLeadDto,
  type ApiFunnelStage,
  type ApiLead,
} from '@/features/leads/api-mapper'
import type { LeadFormValues } from '@/features/leads/lead-form/schema'
import { leadsService } from '@/services/leads.service'
import { funnelStagesService } from '@/services/funnel-stages.service'
import { propertiesService } from '@/services/properties.service'
import type { ApiProperty } from '@/features/empreendimentos/api'
import { useDebouncedValue } from '@/lib/use-debounced-value'
import { usersService } from '@/services/users.service'
import { useHydrated } from '@/lib/use-hydrated'
import { useAuthStore } from '@/store/auth.store'
import { pluralizar } from '@/lib/pluralizar'

type ViewMode = 'kanban' | 'list'

const RANGE_DEBOUNCE_MS = 500

// Digitando o valor, espera 500 ms para consultar; apagar o campo (ou "Limpar filtros") vale na hora
function useDebouncedCurrency(value: string) {
  const debounced = useDebouncedValue(value, RANGE_DEBOUNCE_MS)
  return parseCurrency(value) === undefined ? '' : debounced
}

interface ApiUser {
  id: string
  name: string
  role: string
}

export default function LeadsPage() {
  const [view, setView] = useState<ViewMode>('kanban')
  // Filtro "Arquivados": troca o quadro pela lista de arquivados (com Restaurar) e removidos
  const [showArchived, setShowArchived] = useState(false)
  const [filters, setFilters] = useState<LeadFilters>(defaultLeadFilters)
  // "Cadastrar como lead" do simulador: o rascunho (só em memória) abre o formulário preenchido
  const [simulationPrefill] = useState<LeadFormInitialValues | undefined>(() => {
    const draft = useSimulationDraftStore.getState().draft
    if (!draft) return undefined
    return {
      income: toCurrencyMaskValue(draft.income),
      fgtsValue: toCurrencyMaskValue(draft.fgtsValue),
      ownResources: toCurrencyMaskValue(draft.ownResources),
    }
  })
  // Formulário completo pedido de outra tela (ex.: "Novo lead" do Meu dia)
  const [fullFormRequested] = useState(() => useQuickLeadStore.getState().fullFormRequested)
  const [isDialogOpen, setIsDialogOpen] = useState(simulationPrefill !== undefined || fullFormRequested)
  const openQuickLead = useQuickLeadStore((state) => state.openQuickLead)
  const clearFullFormRequest = useQuickLeadStore((state) => state.clearFullFormRequest)
  const [usePrefill, setUsePrefill] = useState(simulationPrefill !== undefined)
  const clearSimulationDraft = useSimulationDraftStore((state) => state.clearDraft)
  // Já foi para o estado local: o rascunho não pode reabrir o formulário numa próxima visita
  useEffect(() => {
    clearSimulationDraft()
    clearFullFormRequest()
  }, [clearSimulationDraft, clearFullFormRequest])
  const queryClient = useQueryClient()
  const isHydrated = useHydrated()
  const user = useAuthStore((state) => state.user)
  // Depois da hidratação: o usuário vem do localStorage e o HTML do servidor não o conhece
  const showCadences = isHydrated && canManageCadences(user)
  const showFunnel = isHydrated && canManageFunnel(user)

  const { data: stages } = useQuery<ApiFunnelStage[]>({
    queryKey: ['funnel-stages'],
    queryFn: funnelStagesService.findAll,
  })

  const { data: brokers } = useQuery<ApiUser[]>({
    queryKey: ['users'],
    queryFn: () => usersService.findAll(),
  })
  const brokerOptions = (brokers ?? []).filter((user) => user.role !== 'administrativo')

  // Imóveis ativos da organização (o backend já filtra active), mesma chave da tela de empreendimentos
  const { data: propertiesData, isLoading: propertiesLoading } = useQuery<{ data: ApiProperty[] }>({
    queryKey: ['properties', { limit: '100' }],
    queryFn: () => propertiesService.findAll({ limit: '100' }),
  })
  const propertyOptions = (propertiesData?.data ?? []).map(({ id, title, code, kind }) => ({ id, title, code, kind }))

  const minInterestValue = useDebouncedCurrency(filters.minInterestValue)
  const maxInterestValue = useDebouncedCurrency(filters.maxInterestValue)
  const queryParams = buildLeadsQueryParams({ ...filters, minInterestValue, maxInterestValue }, stages ?? [])

  const { data: leadsData, isLoading } = useQuery<{ data: ApiLead[] }>({
    queryKey: ['leads', queryParams],
    queryFn: () => leadsService.findAll({ ...queryParams, limit: '100' }),
    enabled: stages !== undefined,
    // Trocar filtro mantém o quadro na tela até a resposta nova (sem piscar o skeleton)
    placeholderData: keepPreviousData,
  })

  const createLead = useMutation({
    mutationFn: (dto: Record<string, unknown>) => leadsService.create(dto),
    onSuccess: (lead) => {
      queryClient.invalidateQueries({ queryKey: ['leads'] })
      // Todo lead novo entra numa etapa e ganha as tarefas da cadência: invalida tasks, my-day e my-day-summary
      invalidateMyDayQueries(queryClient)
      toast.add({ title: createdLeadToastTitle(lead.cadence), type: 'success' })
    },
    onError: (error: unknown) => {
      if (isAxiosError(error) && error.response?.status === 409) {
        toast.add({
          title: 'Cliente já cadastrado',
          description: error.response.data?.message ?? 'Telefone já cadastrado.',
          type: 'error',
        })
        return
      }
      toast.add({ title: 'Não foi possível criar o lead', type: 'error' })
    },
  })

  async function handleSubmitLead(data: LeadFormValues) {
    await createLead.mutateAsync(mapFormValuesToCreateLeadDto(data))
  }

  const leads = (leadsData?.data ?? []).map(mapApiLeadToLead)
  const totalVgv = leads.reduce((sum, lead) => sum + (lead.interestValue ?? 0), 0)

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[28px] font-semibold text-brand">Leads</h1>
          {isLoading ? (
            <p className="mt-1 text-sm text-muted-foreground">Carregando...</p>
          ) : (
            <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
              <span>{pluralizar(leads.length, 'lead', 'leads')}</span>
              {totalVgv > 0 && (
                <>
                  <span>·</span>
                  <span className="font-semibold text-muted-foreground">{formatVgv(totalVgv)} em potencial</span>
                </>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {showFunnel && (
            <Link
              href="/funil"
              aria-label="Etapas do funil"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-[8px] border-[0.5px] border-line bg-paper px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-canvas sm:h-10"
            >
              <Columns3 className="h-4 w-4" />
              <span className="hidden sm:inline">Etapas do funil</span>
            </Link>
          )}
          {showCadences && (
            <Link
              href="/cadencias"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-[8px] border-[0.5px] border-line bg-paper px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-canvas sm:h-10"
            >
              <Workflow className="h-4 w-4" />
              Cadências
            </Link>
          )}
          <button
            type="button"
            onClick={() => setShowArchived((current) => !current)}
            aria-pressed={showArchived}
            aria-label="Arquivados"
            className={`inline-flex h-11 items-center justify-center gap-2 rounded-[8px] border-[0.5px] px-3 text-sm font-medium transition-colors sm:h-10 ${
              showArchived ? 'border-brand bg-line text-brand' : 'border-line bg-paper text-muted-foreground hover:bg-canvas'
            }`}
          >
            <Archive className="h-4 w-4" />
            <span className="hidden sm:inline">Arquivados</span>
          </button>
          <div className="flex items-center gap-1 rounded-[8px] border-[0.5px] border-line bg-paper p-1">
            <button
              type="button"
              aria-label="Visualizar em kanban"
              onClick={() => setView('kanban')}
              className={`rounded-[6px] p-1.5 ${
                view === 'kanban' ? 'bg-line text-brand' : 'text-muted-foreground hover:bg-canvas'
              }`}
            >
              <SquareKanban className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Visualizar em lista"
              onClick={() => setView('list')}
              className={`rounded-[6px] p-1.5 ${
                view === 'list' ? 'bg-line text-brand' : 'text-muted-foreground hover:bg-canvas'
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={openQuickLead}
            aria-label="Cadastro rápido"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-[8px] border-[1.5px] border-line bg-paper px-3 text-sm font-medium text-brand transition-colors hover:bg-canvas sm:h-auto sm:py-2"
          >
            <Zap className="h-4 w-4" />
            <span className="hidden sm:inline">Cadastro rápido</span>
          </button>
          <button
            type="button"
            onClick={() => setIsDialogOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-[8px] bg-brand px-4 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-ink"
          >
            <Plus className="h-4 w-4" />
            Novo lead
          </button>
        </div>
      </div>

      <PendingSalesBanner />

      {showArchived ? (
        <ArchivedLeadsList onBack={() => setShowArchived(false)} />
      ) : (
        <>
          <FiltersBar
            filters={filters}
            onChange={setFilters}
            brokers={brokerOptions}
            properties={propertyOptions}
            propertiesLoading={propertiesLoading}
          />

          {isLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-40 rounded-[16px]" />
              ))}
            </div>
          ) : leads.length === 0 && hasActiveFilters(filters) ? (
            <EmptyState
              icon={<Users className="h-6 w-6" />}
              title="Nenhum lead com esses filtros"
              description="Mude a busca ou os filtros, ou veja os arquivados."
              action={{ label: 'Limpar filtros', onClick: () => setFilters(defaultLeadFilters) }}
            />
          ) : leads.length === 0 ? (
            <EmptyState
              icon={<Users className="h-6 w-6" />}
              title="Nenhum lead ainda"
              description="Cadastre o primeiro com nome e telefone: ele entra no funil e ganha as tarefas de acompanhamento."
              action={{ label: 'Cadastro rápido', onClick: openQuickLead }}
            />
          ) : view === 'kanban' ? (
            <KanbanBoard leads={leads} />
          ) : (
            <LeadsListView leads={leads} />
          )}
        </>
      )}

      <NewLeadDialog
        open={isDialogOpen}
        onOpenChange={(open) => {
          setIsDialogOpen(open)
          if (!open) setUsePrefill(false)
        }}
        initialValues={usePrefill ? simulationPrefill : undefined}
        brokers={brokerOptions}
        onSubmitLead={handleSubmitLead}
      />
    </div>
  )
}
