import { LayoutGrid, List, Search } from 'lucide-react'
import type { PropertyKind } from '@/types'
import { SearchableSelect } from '@/components/ui/searchable-select'
import {
  BEDROOM_OPTIONS,
  DEVELOPMENT_STATUS_META,
  DEVELOPMENT_STATUSES,
  PARKING_OPTIONS,
  PRICE_RANGE_OPTIONS,
  RESALE_STATUS_META,
  RESALE_STATUSES,
} from './constants'

export interface PropertyFilters {
  search: string
  city: string
  status: string
  priceRangeId: string
  bedrooms: string
  parkingSpots: string
  /** Revenda: todos | publicados | nao_publicados (publishToPortals) */
  portal: string
}

export const defaultPropertyFilters: PropertyFilters = {
  search: '',
  city: 'todas',
  status: 'todos',
  priceRangeId: 'todas',
  bedrooms: 'todos',
  parkingSpots: 'todos',
  portal: 'todos',
}

export type ViewMode = 'grid' | 'list'

const selectClassName =
  'rounded-[8px] border-[1.5px] border-line bg-paper px-3 py-2 text-sm text-brand outline-none focus:border-brand'

export function FiltersBar({
  kind,
  filters,
  onChange,
  viewMode,
  onViewModeChange,
  cities,
  citiesLoading,
}: {
  kind: PropertyKind
  /** Cidades dos imóveis ativos da organização (GET /properties/cities) */
  cities: string[]
  citiesLoading?: boolean
  filters: PropertyFilters
  onChange: (filters: PropertyFilters) => void
  viewMode: ViewMode
  onViewModeChange: (mode: ViewMode) => void
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
      <div className="relative flex-1 sm:min-w-[220px]">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          value={filters.search}
          onChange={(event) => onChange({ ...filters, search: event.target.value })}
          placeholder="Buscar por título, bairro ou código"
          className="w-full rounded-[8px] border-[1.5px] border-line bg-paper py-2 pl-9 pr-3 text-sm text-brand outline-none placeholder:text-muted-foreground focus:border-brand"
        />
      </div>

      <SearchableSelect
        ariaLabel="Cidade"
        value={filters.city}
        onChange={(city) => onChange({ ...filters, city })}
        fixedOptions={[{ value: 'todas', label: 'Todas as cidades' }]}
        options={cities.map((city) => ({ value: city, label: city }))}
        placeholder="Todas as cidades"
        searchPlaceholder="Buscar cidade"
        emptyText="Nenhuma cidade encontrada"
        isLoading={citiesLoading}
        className="sm:w-52"
      />

      <select
        value={filters.status}
        onChange={(event) => onChange({ ...filters, status: event.target.value })}
        className={selectClassName}
      >
        <option value="todos">Todos os status</option>
        {kind === 'empreendimento'
          ? DEVELOPMENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {DEVELOPMENT_STATUS_META[status].label}
              </option>
            ))
          : RESALE_STATUSES.map((status) => (
              <option key={status} value={status}>
                {RESALE_STATUS_META[status].label}
              </option>
            ))}
      </select>

      {kind === 'empreendimento' ? (
        <select
          value={filters.priceRangeId}
          onChange={(event) => onChange({ ...filters, priceRangeId: event.target.value })}
          className={selectClassName}
        >
          {PRICE_RANGE_OPTIONS.map((range) => (
            <option key={range.id} value={range.id}>
              {range.label}
            </option>
          ))}
        </select>
      ) : (
        <>
          <select
            value={filters.bedrooms}
            onChange={(event) => onChange({ ...filters, bedrooms: event.target.value })}
            className={selectClassName}
          >
            <option value="todos">Quartos</option>
            {BEDROOM_OPTIONS.map((count) => (
              <option key={count} value={count}>
                {count}+ quartos
              </option>
            ))}
          </select>

          <select
            value={filters.parkingSpots}
            onChange={(event) => onChange({ ...filters, parkingSpots: event.target.value })}
            className={selectClassName}
          >
            <option value="todos">Vagas</option>
            {PARKING_OPTIONS.map((count) => (
              <option key={count} value={count}>
                {count}+ vagas
              </option>
            ))}
          </select>

          <select
            value={filters.portal}
            onChange={(event) => onChange({ ...filters, portal: event.target.value })}
            aria-label="Publicação nos portais"
            className={selectClassName}
          >
            <option value="todos">Portais: todos</option>
            <option value="publicados">Publicados nos portais</option>
            <option value="nao_publicados">Não publicados</option>
          </select>
        </>
      )}

      {kind === 'revenda' && (
        <div className="flex items-center gap-1 rounded-[8px] border-[0.5px] border-line bg-paper p-1 sm:ml-auto">
          <button
            type="button"
            aria-label="Visualizar em grade"
            onClick={() => onViewModeChange('grid')}
            className={`rounded-[6px] p-1.5 ${
              viewMode === 'grid' ? 'bg-line text-brand' : 'text-muted-foreground hover:bg-canvas'
            }`}
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Visualizar em lista"
            onClick={() => onViewModeChange('list')}
            className={`rounded-[6px] p-1.5 ${
              viewMode === 'list' ? 'bg-line text-brand' : 'text-muted-foreground hover:bg-canvas'
            }`}
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  )
}
