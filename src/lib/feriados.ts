import { parseLocalISODate, toLocalISODate } from './date'

/**
 * Feriados nacionais (fixos e móveis), calculados sem biblioteca. Os móveis saem da Páscoa:
 * Carnaval (segunda e terça, 48 e 47 dias antes), Sexta-Feira Santa (2 antes) e Corpus Christi (60 depois).
 * Carnaval e Corpus Christi são ponto facultativo nacional, mas entram: quase ninguém atende nesses dias.
 * Só serve para AVISO visual de data não útil: nunca bloqueia nem muda data calculada.
 */
export interface Feriado {
  /** AAAA-MM-DD */
  data: string
  nome: string
}

const FIXOS: { mes: number; dia: number; nome: string }[] = [
  { mes: 1, dia: 1, nome: 'Confraternização Universal' },
  { mes: 4, dia: 21, nome: 'Tiradentes' },
  { mes: 5, dia: 1, nome: 'Dia do Trabalho' },
  { mes: 9, dia: 7, nome: 'Independência do Brasil' },
  { mes: 10, dia: 12, nome: 'Nossa Senhora Aparecida' },
  { mes: 11, dia: 2, nome: 'Finados' },
  { mes: 11, dia: 15, nome: 'Proclamação da República' },
  { mes: 11, dia: 20, nome: 'Dia Nacional de Zumbi e da Consciência Negra' },
  { mes: 12, dia: 25, nome: 'Natal' },
]

function iso(ano: number, mes: number, dia: number) {
  return `${ano}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`
}

/** Domingo de Páscoa (algoritmo de Meeus/Jones/Butcher, calendário gregoriano) */
export function domingoDePascoa(ano: number): string {
  const a = ano % 19
  const b = Math.floor(ano / 100)
  const c = ano % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const mes = Math.floor((h + l - 7 * m + 114) / 31)
  const dia = ((h + l - 7 * m + 114) % 31) + 1
  return iso(ano, mes, dia)
}

function somarDias(dia: string, dias: number) {
  const data = parseLocalISODate(dia)
  data.setDate(data.getDate() + dias)
  return toLocalISODate(data)
}

const cache = new Map<number, Feriado[]>()

export function feriadosNacionais(ano: number): Feriado[] {
  const pronto = cache.get(ano)
  if (pronto) return pronto

  const pascoa = domingoDePascoa(ano)
  const lista = [
    ...FIXOS.map(({ mes, dia, nome }) => ({ data: iso(ano, mes, dia), nome })),
    { data: somarDias(pascoa, -48), nome: 'Carnaval' },
    { data: somarDias(pascoa, -47), nome: 'Carnaval' },
    { data: somarDias(pascoa, -2), nome: 'Sexta-Feira Santa' },
    { data: somarDias(pascoa, 60), nome: 'Corpus Christi' },
  ].sort((x, y) => x.data.localeCompare(y.data))

  cache.set(ano, lista)
  return lista
}

export type DiaNaoUtil = { tipo: 'sabado' } | { tipo: 'domingo' } | { tipo: 'feriado'; nome: string }

/**
 * null para dia útil. Aceita Date (dia local) ou texto AAAA-MM-DD / AAAA-MM-DDTHH:mm (datetime-local).
 * Feriado tem precedência: o Natal num sábado aparece como "feriado (Natal)". Texto inválido ou vazio = null
 */
export function verificarDiaNaoUtil(data: Date | string | null | undefined): DiaNaoUtil | null {
  if (!data) return null
  const dia = typeof data === 'string' ? data.slice(0, 10) : toLocalISODate(data)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dia)) return null
  const local = parseLocalISODate(dia)
  if (Number.isNaN(local.getTime())) return null

  const feriado = feriadosNacionais(local.getFullYear()).find((item) => item.data === dia)
  if (feriado) return { tipo: 'feriado', nome: feriado.nome }

  const semana = local.getDay()
  if (semana === 6) return { tipo: 'sabado' }
  if (semana === 0) return { tipo: 'domingo' }
  return null
}

export function mensagemDiaNaoUtil(resultado: DiaNaoUtil): string {
  if (resultado.tipo === 'sabado') return 'Essa data cai num sábado. Quer manter?'
  if (resultado.tipo === 'domingo') return 'Essa data cai num domingo. Quer manter?'
  return `Essa data é feriado (${resultado.nome}). Quer manter?`
}

/** Rótulo curto para listas de opções (ex.: "+1 dia · sábado") */
export function rotuloCurtoDiaNaoUtil(resultado: DiaNaoUtil): string {
  if (resultado.tipo === 'sabado') return 'sábado'
  if (resultado.tipo === 'domingo') return 'domingo'
  return resultado.nome
}
