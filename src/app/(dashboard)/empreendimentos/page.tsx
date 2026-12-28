'use client'

import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Archive, Building2, Plus, SearchX } from 'lucide-react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { Property, PropertyKind } from '@/types'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/ui/empty-state'
import { toast } from '@/components/ui/toast'
import { propertiesService } from '@/services/properties.service'
import { usersService } from '@/services/users.service'
import { DevelopmentCard } from '@/features/empreendimentos/development-card'
import { defaultPropertyFilters, FiltersBar, type PropertyFilters, type ViewMode } from '@/features/empreendimentos/filters-bar'
import { NewDevelopmentDialog } from '@/features/empreendimentos/new-development-dialog'
import { NewPropertyDialog } from '@/features/empreendimentos/new-property-dialog'
import { PRICE_RANGE_OPTIONS } from '@/features/empreendimentos/constants'
import { PORTAL_TAB_INDEX } from '@/features/empreendimentos/resale-form/form'
import { PropertyCard } from '@/features/empreendimentos/property-card'
import { PropertyViewer } from '@/features/empreendimentos/components/property-viewer'
import { PropertyListView } from '@/features/empreendimentos/property-list-view'
import { mapApiPropertyToProperty, mapDevelopmentFormToDto, type ApiProperty } from '@/features/empreendimentos/api'
import { apiErrorDetails } from '@/features/empreendimentos/portal/use-portal-config'
import { pluralizar } from '@/lib/pluralizar'
import { InactivePropertiesList } from '@/features/empreendimentos/inactive-properties-list'
import { hasRoleAtLeast } from '@/features/equipe/permissions'
import { useHydrated } from '@/lib/use-hydrated'
import { useAuthStore } from '@/store/auth.store'

// Mensagem da API e, no 400 dos portais, a lista do que falta
function describeError(error: unknown) {
  const { message, missing } = apiErrorDetails(error)
  if (missing.length > 0) return `${message ?? 'Faltam itens'}: ${missing.join(', ')}`
  return message
}

interface ApiUser {
  id: string
  name: string
}

// useSearchParams pede um Suspense para a página continuar estática no build

// A lista de cidades junta grafias que só mudam em maiúsculas ou espaços: o filtro compara do mesmo jeito
function sameCity(city: string | null | undefined, selected: string) {
  return (city ?? '').trim().toLocaleLowerCase('pt-BR') === selected.trim().toLocaleLowerCase('pt-BR')
}
export default function EmpreendimentosPage() {
  return (
    <Suspense fallback={<Skeleton className="h-64 rounded-[16px]" />}>
      <EmpreendimentosContent />
    </Suspense>
  )
}

function EmpreendimentosContent() {
  const searchParams = useSearchParams()
  // ?novo=empreendimento|revenda (ex.: "Cadastrar imóvel" do Vincular imóvel) abre o cadastro uma vez
  const [newRequest] = useState(() => searchParams.get('novo'))
  const [kind, setKind] = useState<PropertyKind>(newRequest === 'revenda' ? 'revenda' : 'empreendimento')
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [filters, setFilters] = useState<PropertyFilters>(defaultPropertyFilters)
  const [isDevelopmentDialogOpen, setIsDevelopmentDialogOpen] = useState(newRequest === 'empreendimento')
  const [isPropertyDialogOpen, setIsPropertyDialogOpen] = useState(newRequest === 'revenda')
  // Filtro "Desativados": lista própria, com Restaurar (coordenador ou superior, como o desativar)
  const [showInactive, setShowInactive] = useState(false)
  const isHydrated = useHydrated()
  const role = useAuthStore((state) => state.user?.role)
  const canRestore = isHydrated && hasRoleAtLeast(role, 'coordenador')
  const [editingDevelopment, setEditingDevelopment] = useState<Property | undefined>(undefined)
  const [editingProperty, setEditingProperty] = useState<Property | undefined>(undefined)
  const [propertyInitialTab, setPropertyInitialTab] = useState(0)
  // "Ver imóvel": guarda o id e lê o imóvel da lista, para refletir as mudanças depois de salvar
  const [viewingId, setViewingId] = useState<string | null>(null)
  const queryClient = useQueryClient()

  const { data: propertiesData, isLoading } = useQuery<{ data: ApiProperty[] }>({
    queryKey: ['properties', { limit: '100' }],
    queryFn: () => propertiesService.findAll({ limit: '100' }),
  })

  // Cidades reais dos imóveis ativos; ['properties', ...] é invalidado ao cadastrar ou editar imóvel
  const { data: cities, isLoading: isCitiesLoading } = useQuery({
    queryKey: ['properties', 'cities'],
    queryFn: propertiesService.findCities,
  })

  const { data: brokers } = useQuery<ApiUser[]>({
    queryKey: ['users'],
    queryFn: () => usersService.findAll(),
  })

  const allProperties = (propertiesData?.data ?? []).map(mapApiPropertyToProperty)
  const developments = allProperties.filter((property) => property.kind === 'empreendimento')
  const resaleProperties = allProperties.filter((property) => property.kind === 'revenda')


  function invalidateProperties() {
    queryClient.invalidateQueries({ queryKey: ['properties'] })
    // O detalhe do lead mostra os imóveis vinculados (título, código, preço) dentro de ['lead', id]
    queryClient.invalidateQueries({ queryKey: ['lead'] })
  }

  const createProperty = useMutation({
    mutationFn: (dto: Record<string, unknown>) => propertiesService.create(dto),
    onSuccess: () => {
      invalidateProperties()
      toast.add({ title: 'Cadastrado com sucesso!', type: 'success' })
    },
    onError: (error) => {
      toast.add({ title: 'Não foi possível cadastrar', description: describeError(error), type: 'error' })
    },
  })

  const updateProperty = useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: Record<string, unknown> }) =>
      propertiesService.update(id, dto),
    onSuccess: (data: { warning?: string }) => {
      invalidateProperties()
      toast.add({ title: 'Atualizado com sucesso!', type: 'success' })
      // Código trocado num imóvel marcado para os portais
      if (data?.warning) toast.add({ title: data.warning, type: 'warning' })
    },
    onError: (error) => {
      toast.add({ title: 'Não foi possível salvar as alterações', description: describeError(error), type: 'error' })
    },
  })

  const deactivateProperty = useMutation({
    mutationFn: (id: string) => propertiesService.deactivate(id),
    onSuccess: () => {
      invalidateProperties()
      toast.add({ title: 'Desativado com sucesso!', type: 'success' })
    },
    onError: () => {
      toast.add({ title: 'Não foi possível desativar', type: 'error' })
    },
  })

  // ?abrir=<id> (vindo do simulador) abre o imóvel uma vez; fechar limpa a URL
  const router = useRouter()
  const requestedId = searchParams.get('abrir')
  // Já abriu o cadastro pedido por ?novo=: tira da URL para não reabrir ao recarregar
  useEffect(() => {
    if (newRequest) router.replace('/empreendimentos')
  }, [newRequest, router])
  const [handledId, setHandledId] = useState<string | null>(null)
  const requested =
    requestedId && requestedId !== handledId ? allProperties.find((property) => property.id === requestedId) : undefined
  const requestedDevelopment = requested?.kind === 'empreendimento' ? requested : undefined
  const requestedResale = requested?.kind === 'revenda' ? requested : undefined

  function closeRequested() {
    if (!requested) return
    setHandledId(requested.id)
    router.replace('/empreendimentos')
  }

  async function handleSubmitDevelopment(data: Parameters<typeof mapDevelopmentFormToDto>[0]) {
    const dto = mapDevelopmentFormToDto(data)
    const target = requestedDevelopment ?? editingDevelopment
    if (target) {
      await updateProperty.mutateAsync({ id: target.id, dto })
    } else {
      await createProperty.mutateAsync(dto)
    }
  }

  async function handleSubmitProperty(dto: Record<string, unknown>) {
    const target = requestedResale ?? editingProperty
    if (target) {
      await updateProperty.mutateAsync({ id: target.id, dto })
    } else {
      await createProperty.mutateAsync(dto)
    }
  }

  function openNewDialog() {
    if (kind === 'empreendimento') {
      setEditingDevelopment(undefined)
      setIsDevelopmentDialogOpen(true)
    } else {
      setEditingProperty(undefined)
      setPropertyInitialTab(0)
      setIsPropertyDialogOpen(true)
    }
  }

  function editFromViewer(property: Property, tab = 0) {
    setViewingId(null)
    if (property.kind === 'empreendimento') {
      setEditingDevelopment(property)
      setIsDevelopmentDialogOpen(true)
    } else {
      openProperty(property, tab)
    }
  }

  function openProperty(property: Property, tab = 0) {
    setEditingProperty(property)
    setPropertyInitialTab(tab)
    setIsPropertyDialogOpen(true)
  }

  function handleKindChange(nextKind: PropertyKind) {
    setKind(nextKind)
    setFilters(defaultPropertyFilters)
  }

  const search = filters.search.trim().toLowerCase()

  // Título, cidade, bairro ou código (parte dele); o código exato vem primeiro
  function matchesText(property: Property) {
    return (
      search === '' ||
      property.title.toLowerCase().includes(search) ||
      property.city.toLowerCase().includes(search) ||
      (property.neighborhood ?? '').toLowerCase().includes(search) ||
      (property.code ?? '').toLowerCase().includes(search)
    )
  }

  function exactCodeFirst(list: Property[]) {
    const exact = list.find((property) => search !== '' && (property.code ?? '').toLowerCase() === search)
    return exact ? [exact, ...list.filter((property) => property !== exact)] : list
  }

  const filteredDevelopments = exactCodeFirst(developments.filter((development) => {
    const matchesSearch = matchesText(development)
    const matchesCity = filters.city === 'todas' || sameCity(development.city, filters.city)
    const matchesStatus = filters.status === 'todos' || development.status === filters.status
    const priceRange = PRICE_RANGE_OPTIONS.find((range) => range.id === filters.priceRangeId)
    const startingPrice = development.startingPrice ?? 0
    const matchesPriceRange =
      !priceRange ||
      priceRange.id === 'todas' ||
      ((priceRange.min === undefined || startingPrice >= priceRange.min) &&
        (priceRange.max === undefined || startingPrice <= priceRange.max))

    return matchesSearch && matchesCity && matchesStatus && matchesPriceRange
  }))

  const filteredProperties = exactCodeFirst(resaleProperties.filter((property) => {
    const matchesSearch = matchesText(property)
    const matchesCity = filters.city === 'todas' || sameCity(property.city, filters.city)
    const matchesStatus = filters.status === 'todos' || property.status === filters.status
    const matchesBedrooms =
      filters.bedrooms === 'todos' || (property.bedrooms ?? 0) >= Number(filters.bedrooms)
    const matchesParking =
      filters.parkingSpots === 'todos' || (property.parkingSpots ?? 0) >= Number(filters.parkingSpots)
    const matchesPortal =
      filters.portal === 'todos' || (filters.portal === 'publicados') === (property.publishToPortals ?? false)

    return matchesSearch && matchesCity && matchesStatus && matchesBedrooms && matchesParking && matchesPortal
  }))

  const isEmptyForKind = kind === 'empreendimento' ? developments.length === 0 : resaleProperties.length === 0

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[28px] font-semibold text-brand">Empreendimentos &amp; Imóveis</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {isLoading
              ? 'Carregando...'
              : kind === 'empreendimento'
                ? pluralizar(filteredDevelopments.length, 'empreendimento', 'empreendimentos')
                : pluralizar(filteredProperties.length, 'imóvel', 'imóveis')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowInactive((current) => !current)}
            aria-pressed={showInactive}
            aria-label="Desativados"
            className={`inline-flex h-11 items-center justify-center gap-2 rounded-[8px] border-[0.5px] px-3 text-sm font-medium transition-colors sm:h-10 ${
              showInactive ? 'border-brand bg-line text-brand' : 'border-line bg-paper text-muted-foreground hover:bg-canvas'
            }`}
          >
            <Archive className="h-4 w-4" />
            <span className="hidden sm:inline">Desativados</span>
          </button>
          <div className="flex items-center gap-1 rounded-[8px] border-[0.5px] border-line bg-paper p-1">
            <button
              type="button"
              onClick={() => handleKindChange('empreendimento')}
              className={`rounded-[6px] px-3 py-1.5 text-sm font-medium transition-colors ${
                kind === 'empreendimento' ? 'bg-line text-brand' : 'text-muted-foreground hover:bg-canvas'
              }`}
            >
              Empreendimentos
            </button>
            <button
              type="button"
              onClick={() => handleKindChange('revenda')}
              className={`rounded-[6px] px-3 py-1.5 text-sm font-medium transition-colors ${
                kind === 'revenda' ? 'bg-line text-brand' : 'text-muted-foreground hover:bg-canvas'
              }`}
            >
              Imóveis (Revenda)
            </button>
          </div>

          <button
            type="button"
            onClick={openNewDialog}
            className="inline-flex items-center justify-center gap-2 rounded-[8px] bg-brand px-4 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-ink"
          >
            <Plus className="h-4 w-4" />
            Novo
          </button>
        </div>
      </div>

      {showInactive ? (
        <InactivePropertiesList canRestore={canRestore} onBack={() => setShowInactive(false)} />
      ) : (
        <>
          <FiltersBar
            kind={kind}
            filters={filters}
            onChange={setFilters}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            cities={cities ?? []}
            citiesLoading={isCitiesLoading}
          />

          {isLoading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-64 rounded-[16px]" />
              ))}
            </div>
          ) : isEmptyForKind ? (
            <EmptyState
              icon={<Building2 className="h-6 w-6" />}
              title={kind === 'empreendimento' ? 'Nenhum empreendimento cadastrado' : 'Nenhum imóvel cadastrado'}
              description="Cadastre o primeiro imóvel do portfólio para começar a vincular leads e registrar vendas."
              action={{ label: 'Cadastrar primeiro imóvel', onClick: openNewDialog }}
            />
          ) : (kind === 'empreendimento' ? filteredDevelopments : filteredProperties).length === 0 ? (
            // Há imóveis, mas nenhum passa nos filtros: nunca uma lista vazia sem saída
            <EmptyState
              icon={<SearchX className="h-6 w-6" />}
              title="Nenhum resultado com esses filtros"
              description="Mude a busca ou os filtros para ver os imóveis cadastrados."
              action={{ label: 'Limpar filtros', onClick: () => setFilters(defaultPropertyFilters) }}
            />
          ) : kind === 'empreendimento' ? (
            <div className="space-y-4">
              {filteredDevelopments.map((development) => (
                <DevelopmentCard
                  key={development.id}
                  development={development}
                  onView={() => setViewingId(development.id)}
                  onEdit={() => {
                    setEditingDevelopment(development)
                    setIsDevelopmentDialogOpen(true)
                  }}
                  onDeactivate={() => deactivateProperty.mutate(development.id)}
                />
              ))}
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredProperties.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  onView={() => setViewingId(property.id)}
                  onEdit={() => openProperty(property)}
                  onOpenPortal={() => openProperty(property, PORTAL_TAB_INDEX)}
                  onDeactivate={() => deactivateProperty.mutate(property.id)}
                />
              ))}
            </div>
          ) : (
            <PropertyListView
              properties={filteredProperties}
              onView={(property) => setViewingId(property.id)}
              onEdit={(property) => openProperty(property)}
              onOpenPortal={(property) => openProperty(property, PORTAL_TAB_INDEX)}
              onDeactivate={(property) => deactivateProperty.mutate(property.id)}
            />
          )}
        </>
      )}

      <PropertyViewer
        property={allProperties.find((item) => item.id === viewingId)}
        open={viewingId !== null}
        onOpenChange={(open) => {
          if (!open) setViewingId(null)
        }}
        onEdit={editFromViewer}
      />
      <NewDevelopmentDialog
        key={(requestedDevelopment ?? editingDevelopment)?.id ?? 'new-development'}
        open={isDevelopmentDialogOpen || requestedDevelopment !== undefined}
        onOpenChange={(open) => {
          if (!open) closeRequested()
          setIsDevelopmentDialogOpen(open)
        }}
        development={requestedDevelopment ?? editingDevelopment}
        onSubmitDevelopment={handleSubmitDevelopment}
        brokers={brokers ?? []}
      />
      <NewPropertyDialog
        key={(requestedResale ?? editingProperty)?.id ?? 'new-property'}
        open={isPropertyDialogOpen || requestedResale !== undefined}
        onOpenChange={(open) => {
          if (!open) closeRequested()
          setIsPropertyDialogOpen(open)
        }}
        property={requestedResale ?? editingProperty}
        initialTab={requestedResale ? 0 : propertyInitialTab}
        onSubmitProperty={handleSubmitProperty}
        brokers={brokers ?? []}
      />
    </div>
  )
}
