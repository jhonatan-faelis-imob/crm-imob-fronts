import { PLANS } from './plans'

export type LossInput = {
  leads: number
  noFollowUp: number
  wouldClose: number
  ticket: number
  commission: number
}

// Vazio, inválido ou negativo conta como 0
const positive = (value: number) => (Number.isFinite(value) && value > 0 ? value : 0)
const percent = (value: number) => Math.min(100, positive(value)) / 100

export function calculateLoss(input: LossInput) {
  const perMonth =
    positive(input.leads) *
    percent(input.noFollowUp) *
    percent(input.wouldClose) *
    positive(input.ticket) *
    percent(input.commission)
  const corretorPrice = PLANS.find((plan) => plan.id === 'corretor')!.price
  return { perMonth, perYear: perMonth * 12, corretorYears: perMonth / (corretorPrice * 12) }
}

/** "1.250,5" -> 1250.5 (ponto é milhar, vírgula é decimal). Vazio ou inválido -> 0 */
export function parseNumber(raw: string) {
  const value = Number(raw.replace(/\./g, '').replace(',', '.'))
  return Number.isFinite(value) ? value : 0
}

const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
const years = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })

export const formatMoney = (value: number) => money.format(value)
export const formatYears = (value: number) => years.format(value)
