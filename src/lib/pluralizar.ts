/**
 * Contador com singular e plural certos: pluralizar(1, 'lead', 'leads') = "1 lead".
 * Em português, zero vai no plural ("0 leads"). Usar em toda a interface, nunca `${n} leads` fixo
 */
export function pluralizar(n: number, singular: string, plural: string): string {
  return `${n} ${palavraNoPlural(n, singular, plural)}`
}

/** Só a palavra, para quando o número fica em outro lugar da frase ("Os 3 passos dela também serão removidos") */
export function palavraNoPlural(n: number, singular: string, plural: string): string {
  return Math.abs(n) === 1 ? singular : plural
}
