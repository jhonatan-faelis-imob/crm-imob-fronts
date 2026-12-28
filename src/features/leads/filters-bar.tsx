'use client'

import { useState } from 'react'
import { Info, Search, SlidersHorizontal, X } from 'lucide-react'
import { IMaskInput } from 'react-imask'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import { LEAD_SOURCES } from './sources'
import { STATUS_META, STATUS_ORDER, STATUS_TERMINAL_ORDER } from './constants'
import { currencyMask } from './lead-form/masks'
import {
  countActiveFilters,
  defaultLeadFilters,
  hasActiveFilters,
  hasInterestRange,
  interestRange,
  type LeadFilters,
} from './lead-filters'
import { PropertyFilterSelect, type PropertyFilterOption } from './property-filter-select'

export { defaultLeadFilters, type LeadFilters } from './lead-filters'

const ALL_STATUSES = [...STATUS_ORDER, ...STATUS_TERMINAL_ORDER]

// No celular (dentro do Sheet) os campos ocupam a largura toda, com 44px de altura e fonte de 16px (sem zoom no iOS)
const fieldClassName =
  'h-11 w-full rounded-[8px] border-[1.5px] border-line bg-paper px-3 text-base text-brand outline-none focus:border-brand sm:h-auto sm:w-auto sm:py-2 sm:text-sm'

type FieldsProps = {
  filters: LeadFilters
  onChange: (filters: LeadFilters) => void
  brokers: { id: string; name: string }[]
  properties: PropertyFilterOption[]
  propertiesLoading?: boolean
}

function FilterFields({ filters, onChange, brokers, properties, propertiesLoading }: FieldsProps) {
  return (
    <>
      <select
        aria-label="Etapa"
        value={filters.status}
        onChange={(event) => onChange({ ...filters, status: event.target.value as LeadFilters['status'] })}
        className={fieldClassName}
      >
        <option value="todos">Todas as etapas</option>
        {ALL_STATUSES.map((status) => (
          <option key={status} value={status}>
            {STATUS_META[status].label}
          </option>
        ))}
      </select>

      <select
        aria-label="Origem"
        value={filters.source}
        onChange={(event) => onChange({ ...filters, source: event.target.value as LeadFilters['source'] })}
        className={fieldClassName}
      >
        <option value="todos">Todas as origens</option>
        {LEAD_SOURCES.map(({ value: source, label }) => (
          <option key={source} value={source}>
            {label}
          </option>
        ))}
      </select>

      <select
        aria-label="Responsável"
        value={filters.brokerId}
        onChange={(event) => onChange({ ...filters, brokerId: event.target.value })}
        className={fieldClassName}
      >
        <option value="todos">Todos os responsáveis</option>
        {brokers.map((broker) => (
          <option key={broker.id} value={broker.id}>
            {broker.name}
          </option>
        ))}
      </select>

      <fieldset className="flex w-full items-center gap-2 sm:w-auto">
        <legend className="sr-only">Valor de interesse</legend>
        <span className="hidden shrink-0 text-sm text-muted-foreground lg:inline">Valor</span>
        {/* Mesma máscara de moeda do cadastro de lead; o número só sai daqui pelo parseCurrency */}
        <IMaskInput
          {...currencyMask}
          aria-label="Valor de interesse: de"
          placeholder="De R$"
          inputMode="numeric"
          value={filters.minInterestValue}
          unmask={false}
          onAccept={(value: string) => onChange({ ...filters, minInterestValue: value })}
          className={cn(fieldClassName, 'min-w-0 flex-1 sm:w-32 sm:flex-none')}
        />
        <span className="shrink-0 text-sm text-muted-foreground">até</span>
        <IMaskInput
          {...currencyMask}
          aria-label="Valor de interesse: até"
          placeholder="Até R$"
          inputMode="numeric"
          value={filters.maxInterestValue}
          unmask={false}
          onAccept={(value: string) => onChange({ ...filters, maxInterestValue: value })}
          className={cn(fieldClassName, 'min-w-0 flex-1 sm:w-32 sm:flex-none')}
        />
      </fieldset>

      <PropertyFilterSelect
        value={filters.property}
        onChange={(property) => onChange({ ...filters, property })}
        properties={properties}
        isLoading={propertiesLoading}
        className="h-11 w-full text-base sm:h-auto sm:w-56 sm:text-sm"
      />
    </>
  )
}

function ClearButton({ onClear, className }: { onClear: () => void; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClear}
      className={cn(
        'flex items-center justify-center gap-1.5 rounded-[8px] px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-canvas',
        className,
      )}
    >
      <X className="h-4 w-4" />
      Limpar filtros
    </button>
  )
}

export function FiltersBar(props: FieldsProps) {
  const { filters, onChange } = props
  const [sheetOpen, setSheetOpen] = useState(false)
  const activeCount = countActiveFilters(filters)
  const showRangeNotice = hasInterestRange(filters)
  const { min, max } = interestRange(filters)
  const invertedRange = min !== undefined && max !== undefined && min > max

  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="flex gap-2 sm:contents">
          <div className="relative flex-1 sm:min-w-[220px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={filters.search}
              onChange={(event) => onChange({ ...filters, search: event.target.value })}
              placeholder="Buscar por nome ou telefone"
              className="h-11 w-full rounded-[8px] border-[1.5px] border-line bg-paper pl-9 pr-3 text-base text-brand outline-none placeholder:text-muted-foreground focus:border-brand sm:h-auto sm:py-2 sm:text-sm"
            />
          </div>

          {/* Celular: os filtros ficam num Sheet inferior; o selo mostra quantos estão ativos */}
          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <SheetTrigger
              render={
                <button
                  type="button"
                  className="relative flex h-11 shrink-0 items-center gap-2 rounded-[8px] border-[1.5px] border-line bg-paper px-3 text-sm font-medium text-brand sm:hidden"
                />
              }
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filtros
              {activeCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1.5 text-[11px] font-semibold text-paper">
                  {activeCount}
                </span>
              )}
            </SheetTrigger>
            <SheetContent side="bottom" className="max-h-[85dvh] gap-0 overflow-y-auto rounded-t-[20px] bg-paper pb-6">
              <SheetHeader className="pb-2">
                <SheetTitle>Filtros</SheetTitle>
              </SheetHeader>
              <div className="flex flex-col gap-3 px-4">
                <FilterFields {...props} />
                {showRangeNotice && <RangeNotice inverted={invertedRange} />}
                <div className="mt-2 flex gap-2">
                  {hasActiveFilters(filters) && (
                    <ClearButton
                      onClear={() => onChange(defaultLeadFilters)}
                      className="h-11 flex-1 border-[0.5px] border-line"
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => setSheetOpen(false)}
                    className="h-11 flex-1 rounded-[8px] bg-brand px-4 text-sm font-medium text-paper hover:bg-ink"
                  >
                    Ver leads
                  </button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>

        <div className="hidden sm:contents">
          <FilterFields {...props} />
        </div>

        {hasActiveFilters(filters) && (
          <ClearButton onClear={() => onChange(defaultLeadFilters)} className="self-start sm:self-auto" />
        )}
      </div>

      {showRangeNotice && <RangeNotice inverted={invertedRange} />}
    </div>
  )
}

function RangeNotice({ inverted }: { inverted: boolean }) {
  return (
    <div className="space-y-0.5 text-xs text-muted-foreground">
      <p className="flex items-start gap-1.5">
        <Info className="mt-px h-3.5 w-3.5 shrink-0" />
        Leads sem valor de interesse preenchido não aparecem nesta busca.
      </p>
      {inverted && <p className="pl-5 text-warning">O valor &quot;De&quot; está maior que o &quot;Até&quot;: nenhum lead cabe nessa faixa.</p>}
    </div>
  )
}
