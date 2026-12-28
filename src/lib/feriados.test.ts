import { describe, expect, it } from 'vitest'
import { domingoDePascoa, feriadosNacionais, mensagemDiaNaoUtil, verificarDiaNaoUtil } from './feriados'

describe('feriados nacionais', () => {
  it('Natal', () => {
    expect(verificarDiaNaoUtil('2026-12-25')).toEqual({ tipo: 'feriado', nome: 'Natal' })
    expect(mensagemDiaNaoUtil({ tipo: 'feriado', nome: 'Natal' })).toBe('Essa data é feriado (Natal). Quer manter?')
  })

  it('Páscoa de 2027 é 28/03: Sexta-Feira Santa 26/03, Carnaval 08 e 09/02, Corpus Christi 27/05', () => {
    expect(domingoDePascoa(2027)).toBe('2027-03-28')
    expect(verificarDiaNaoUtil('2027-03-26')).toEqual({ tipo: 'feriado', nome: 'Sexta-Feira Santa' })
    expect(verificarDiaNaoUtil('2027-05-27')).toEqual({ tipo: 'feriado', nome: 'Corpus Christi' })
    expect(verificarDiaNaoUtil('2027-02-08')).toEqual({ tipo: 'feriado', nome: 'Carnaval' })
    expect(verificarDiaNaoUtil('2027-02-09')).toEqual({ tipo: 'feriado', nome: 'Carnaval' })
  })

  it('Páscoa conferida em outros anos', () => {
    expect(domingoDePascoa(2025)).toBe('2025-04-20')
    expect(domingoDePascoa(2026)).toBe('2026-04-05')
    expect(domingoDePascoa(2028)).toBe('2028-04-16')
  })

  it('sábado e domingo', () => {
    expect(verificarDiaNaoUtil('2027-01-09')).toEqual({ tipo: 'sabado' })
    expect(verificarDiaNaoUtil('2027-01-10')).toEqual({ tipo: 'domingo' })
    expect(mensagemDiaNaoUtil({ tipo: 'sabado' })).toBe('Essa data cai num sábado. Quer manter?')
    expect(mensagemDiaNaoUtil({ tipo: 'domingo' })).toBe('Essa data cai num domingo. Quer manter?')
  })

  it('dia comum é útil (null)', () => {
    expect(verificarDiaNaoUtil('2027-01-13')).toBeNull()
  })

  it('aceita Date local e datetime-local; vazio ou inválido não avisa', () => {
    expect(verificarDiaNaoUtil(new Date(2026, 11, 25, 15, 30))).toEqual({ tipo: 'feriado', nome: 'Natal' })
    expect(verificarDiaNaoUtil('2027-01-09T10:00')).toEqual({ tipo: 'sabado' })
    expect(verificarDiaNaoUtil('')).toBeNull()
    expect(verificarDiaNaoUtil('abc')).toBeNull()
  })

  it('feriado num fim de semana aparece como feriado', () => {
    // 25/12/2027 é sábado
    expect(verificarDiaNaoUtil('2027-12-25')).toEqual({ tipo: 'feriado', nome: 'Natal' })
  })

  it('13 feriados por ano, em ordem', () => {
    const lista = feriadosNacionais(2027)
    expect(lista).toHaveLength(13)
    expect(lista.map((item) => item.data)).toEqual([...lista.map((item) => item.data)].sort())
  })
})
