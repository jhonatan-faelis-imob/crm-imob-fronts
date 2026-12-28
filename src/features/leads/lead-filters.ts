import type { LeadSource, LeadStatus } from '@/types'
import { parseCurrency } from './api-mapper'
import type { PropertyFilterValue } from './property-filter-select'

export interface LeadFilters {
  search: string
  status: LeadStatus | 'todos'
  source: LeadSource | 'todos'
  brokerId: string | 'todos'
  /** Texto com a máscara de moeda ("R$ 200.000,00"); vazio = sem limite */
  minInterestValue: string
  maxInterestValue: string
  /** 'todos', 'com_imovel', 'sem_imovel' ou o id de um imóvel */
  property: PropertyFilterValue
}

export const defaultLeadFilters: LeadFilters = {
  search: '',
  status: 'todos',
  source: 'todos',
  brokerId: 'todos',
  minInterestValue: '',
  maxInterestValue: '',
  property: 'todos',
}

/** Faixa em números (o que vai para a API). Campo vazio ou só "R$ " = sem limite */
export function interestRange(filters: Pick<LeadFilters, 'minInterestValue' | 'maxInterestValue'>) {
  return { min: parseCurrency(filters.minInterestValue), max: parseCurrency(filters.maxInterestValue) }
}

export function hasInterestRange(filters: Pick<LeadFilters, 'minInterestValue' | 'maxInterestValue'>) {
  const { min, max } = interestRange(filters)
  return min !== undefined || max !== undefined
}

/** Filtros ativos fora da busca por texto (a faixa de valor conta como um) */
export function countActiveFilters(filters: LeadFilters) {
  return [
    filters.status !== 'todos',
    filters.source !== 'todos',
    filters.brokerId !== 'todos',
    hasInterestRange(filters),
    filters.property !== 'todos',
  ].filter(Boolean).length
}

export function hasActiveFilters(filters: LeadFilters) {
  return filters.search !== '' || countActiveFilters(filters) > 0
}
