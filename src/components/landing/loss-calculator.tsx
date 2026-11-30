'use client'

import { useId, useState } from 'react'
import { CALCULATOR } from '@/lib/landing/copy'
import { LINKS } from '@/lib/landing/links'
import { calculateLoss, formatMoney, formatYears, parseNumber, type LossInput } from '@/lib/landing/loss'
import { ButtonLink, Eyebrow } from './ui'

type Field = keyof LossInput

const DEFAULTS: Record<Field, string> = {
  leads: '60',
  noFollowUp: '30',
  wouldClose: '5',
  ticket: '250.000',
  commission: '3',
}

const FIELDS = Object.keys(DEFAULTS) as Field[]
const thousands = new Intl.NumberFormat('pt-BR')

// Mantém o que a pessoa digita, só descartando o que não é número
function sanitize(field: Field, raw: string) {
  const sign = raw.trim().startsWith('-') ? '-' : ''
  if (field === 'ticket' || field === 'leads') {
    const digits = raw.replace(/\D/g, '').slice(0, 12)
    return digits ? sign + thousands.format(Number(digits)) : sign
  }
  // Percentuais: aceitam vírgula ou ponto como decimal e param em 100
  const [integer, ...decimals] = raw.replace(/\./g, ',').replace(/[^\d,]/g, '').split(',')
  const value = decimals.length ? `${integer},${decimals.join('')}` : integer
  return !sign && parseNumber(value) > 100 ? '100' : sign + value
}

export function LossCalculator() {
  const [values, setValues] = useState(DEFAULTS)
  const id = useId()
  const result = calculateLoss({
    leads: parseNumber(values.leads),
    noFollowUp: parseNumber(values.noFollowUp),
    wouldClose: parseNumber(values.wouldClose),
    ticket: parseNumber(values.ticket),
    commission: parseNumber(values.commission),
  })

  return (
    <div
      id="calculadora"
      className="mx-auto mt-12 grid max-w-[960px] scroll-mt-[88px] gap-6 rounded-[24px] border border-line bg-paper p-5 sm:p-8 lg:grid-cols-2 lg:gap-8"
    >
      <div>
        <Eyebrow>{CALCULATOR.eyebrow}</Eyebrow>
        <h3 className="mt-2 text-[24px] font-extrabold leading-snug tracking-[-0.02em]">{CALCULATOR.title}</h3>
        <div className="mt-6 space-y-4">
          {FIELDS.map((field) => {
            const { label, suffix, hint } = CALCULATOR.fields[field]
            return (
              <div key={field}>
                <label htmlFor={`${id}-${field}`} className="text-[14px] font-semibold">
                  {label}
                </label>
                <div className="mt-1.5 flex h-12 items-center rounded-[12px] border border-line-strong px-4 focus-within:border-brand focus-within:outline-2 focus-within:outline-brand">
                  <input
                    id={`${id}-${field}`}
                    type="text"
                    inputMode={field === 'ticket' || field === 'leads' ? 'numeric' : 'decimal'}
                    autoComplete="off"
                    value={values[field]}
                    onChange={(event) => setValues((current) => ({ ...current, [field]: sanitize(field, event.target.value) }))}
                    aria-describedby={`${id}-${field}-hint`}
                    className="w-full min-w-0 bg-transparent text-[16px] font-semibold focus:outline-none"
                  />
                  {suffix && <span className="shrink-0 pl-3 text-[14px] font-semibold text-muted-foreground">{suffix}</span>}
                </div>
                <p id={`${id}-${field}-hint`} className="mt-1 text-[13px] text-muted-foreground">
                  {hint}
                </p>
              </div>
            )
          })}
        </div>
      </div>

      <div className="flex flex-col justify-center rounded-[16px] bg-ink p-6 text-center text-paper sm:p-8">
        <div aria-live="polite" aria-atomic="true">
          <p className="text-[15px] font-semibold text-ink-text">{CALCULATOR.resultLabel}</p>
          <p className="mt-3 break-words text-[clamp(36px,6vw,56px)] font-extrabold leading-tight tracking-[-0.03em] text-signal">
            {formatMoney(result.perMonth)}
          </p>
          <p className="mt-2 text-[16px] font-semibold">
            {CALCULATOR.perMonth} · {formatMoney(result.perYear)} {CALCULATOR.perYear}
          </p>
          <p className="mt-5 text-[15px] text-ink-text">
            {CALCULATOR.paysPrefix} {formatYears(result.corretorYears)} {CALCULATOR.paysSuffix}
          </p>
        </div>
        <ButtonLink href={LINKS.signup} variant="paper" className="mt-7 w-full">
          {CALCULATOR.cta}
        </ButtonLink>
        <p className="mt-4 text-[12px] text-ink-muted">{CALCULATOR.note}</p>
      </div>
    </div>
  )
}
