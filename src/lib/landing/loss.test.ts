import { describe, expect, it } from 'vitest'
import { calculateLoss, formatMoney, formatYears, parseNumber } from './loss'
import { trackingQuery, withTracking } from './signup-url'

const DEFAULTS = { leads: 60, noFollowUp: 30, wouldClose: 5, ticket: 250000, commission: 3 }
const plain = (text: string) => text.replace(/ /g, ' ')

describe('calculadora de perda', () => {
  it('bate com os valores padrão', () => {
    const result = calculateLoss(DEFAULTS)
    expect(plain(formatMoney(result.perMonth))).toBe('R$ 6.750')
    expect(plain(formatMoney(result.perYear))).toBe('R$ 81.000')
    expect(formatYears(result.corretorYears)).toBe('6,3')
  })

  it('trata campo vazio e negativo como 0, sem NaN', () => {
    const empty = parseNumber('')
    const result = calculateLoss({ leads: empty, noFollowUp: empty, wouldClose: empty, ticket: empty, commission: empty })
    expect(result).toEqual({ perMonth: 0, perYear: 0, corretorYears: 0 })
    expect(calculateLoss({ ...DEFAULTS, leads: -5 }).perMonth).toBe(0)
    expect(calculateLoss({ ...DEFAULTS, ticket: parseNumber('-') }).perMonth).toBe(0)
  })

  it('limita percentuais a 100 e entende o formato brasileiro', () => {
    expect(calculateLoss({ ...DEFAULTS, noFollowUp: 250 })).toEqual(calculateLoss({ ...DEFAULTS, noFollowUp: 100 }))
    expect(parseNumber('250.000')).toBe(250000)
    expect(parseNumber('2,5')).toBe(2.5)
  })
})

describe('link de cadastro', () => {
  it('preserva só os parâmetros de campanha', () => {
    const query = trackingQuery('?utm_source=meta&utm_campaign=a+b&fbclid=x&gclid=y&source=pwa')
    expect(withTracking('/cadastro', query)).toBe('/cadastro?utm_source=meta&utm_campaign=a+b&fbclid=x&gclid=y')
    expect(withTracking('/cadastro', trackingQuery(''))).toBe('/cadastro')
  })
})
