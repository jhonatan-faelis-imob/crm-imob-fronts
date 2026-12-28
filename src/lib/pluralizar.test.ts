import { describe, expect, it } from 'vitest'
import { palavraNoPlural, pluralizar } from './pluralizar'

describe('pluralizar', () => {
  it('0 vai no plural, 1 no singular, 2 no plural', () => {
    expect(pluralizar(0, 'lead', 'leads')).toBe('0 leads')
    expect(pluralizar(1, 'lead', 'leads')).toBe('1 lead')
    expect(pluralizar(2, 'lead', 'leads')).toBe('2 leads')
  })

  it('palavras compostas e irregulares', () => {
    expect(pluralizar(1, 'imóvel', 'imóveis')).toBe('1 imóvel')
    expect(pluralizar(3, 'tarefa pendente', 'tarefas pendentes')).toBe('3 tarefas pendentes')
    expect(palavraNoPlural(1, 'será removido', 'serão removidos')).toBe('será removido')
    expect(palavraNoPlural(0, 'será removido', 'serão removidos')).toBe('serão removidos')
  })
})
