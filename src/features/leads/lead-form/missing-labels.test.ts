import { describe, expect, it } from 'vitest'
import { formatMissingFields } from '@/lib/missing-fields'
import { leadMissingLabels } from './missing-labels'
import { leadFormDefaultValues, leadFormSchema } from './schema'

function missing(basic: Record<string, unknown>) {
  const values = { ...leadFormDefaultValues, basic: { ...leadFormDefaultValues.basic, ...basic } }
  return leadMissingLabels(leadFormSchema.safeParse(values).error?.issues ?? [])
}

describe('Falta preencher (modal de lead)', () => {
  it('usa os rótulos da tela, na ordem do formulário', () => {
    expect(formatMissingFields(missing({ name: 'Maria', phone: '(19) 99546-1826' }))).toBe(
      'Falta preencher: origem, tipo de atendimento',
    )
  })

  it('atualiza conforme preenche e some quando está tudo certo', () => {
    expect(missing({ name: 'Maria', phone: '(19) 99546-1826', source: 'indicacao' })).toEqual(['tipo de atendimento'])
    expect(missing({ name: 'Maria', phone: '(19) 99546-1826', source: 'indicacao', intent: 'compra' })).toEqual([])
    expect(formatMissingFields([])).toBeNull()
  })

  it('formato inválido também aparece pelo rótulo', () => {
    expect(missing({ name: 'Maria', phone: '123', source: 'indicacao', intent: 'compra', email: 'x' })).toEqual([
      'telefone principal',
      'e-mail válido',
    ])
  })
})
