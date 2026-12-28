import { describe, expect, it } from 'vitest'
import { buildLeadsQueryParams } from './api-mapper'
import { countActiveFilters, defaultLeadFilters, hasInterestRange, type LeadFilters } from './lead-filters'

const PROPERTY_ID = '11111111-1111-4111-8111-111111111111'

function params(overrides: Partial<LeadFilters>) {
  return buildLeadsQueryParams({ ...defaultLeadFilters, ...overrides }, [])
}

describe('buildLeadsQueryParams — valor de interesse e empreendimento', () => {
  it('manda a faixa como número, sem a máscara', () => {
    expect(params({ minInterestValue: 'R$ 200.000,00', maxInterestValue: 'R$ 400.000,50' })).toEqual({
      minInterestValue: '200000',
      maxInterestValue: '400000.5',
    })
  })

  it('só um dos limites, e campo só com "R$ " não vira filtro', () => {
    expect(params({ minInterestValue: 'R$ 250.000,00' })).toEqual({ minInterestValue: '250000' })
    expect(params({ maxInterestValue: 'R$ ' })).toEqual({})
  })

  it('empreendimento: id, com vínculo, sem vínculo e qualquer um', () => {
    expect(params({ property: PROPERTY_ID })).toEqual({ propertyId: PROPERTY_ID })
    expect(params({ property: 'com_imovel' })).toEqual({ hasProperty: 'true' })
    expect(params({ property: 'sem_imovel' })).toEqual({ hasProperty: 'false' })
    expect(params({ property: 'todos' })).toEqual({})
  })

  it('combina com busca e responsável', () => {
    expect(params({ search: 'maria', brokerId: 'u1', minInterestValue: 'R$ 1,00', property: PROPERTY_ID })).toEqual({
      search: 'maria',
      ownerId: 'u1',
      minInterestValue: '1',
      propertyId: PROPERTY_ID,
    })
  })
})

describe('contador de filtros ativos', () => {
  it('a faixa conta como um filtro e a busca não entra no selo', () => {
    expect(countActiveFilters(defaultLeadFilters)).toBe(0)
    expect(
      countActiveFilters({
        ...defaultLeadFilters,
        search: 'maria',
        minInterestValue: 'R$ 1,00',
        maxInterestValue: 'R$ 2,00',
        property: 'sem_imovel',
      }),
    ).toBe(2)
  })

  it('aviso de leads sem valor só com faixa preenchida', () => {
    expect(hasInterestRange(defaultLeadFilters)).toBe(false)
    expect(hasInterestRange({ minInterestValue: 'R$ ', maxInterestValue: '' })).toBe(false)
    expect(hasInterestRange({ minInterestValue: '', maxInterestValue: 'R$ 0,00' })).toBe(true)
  })
})
