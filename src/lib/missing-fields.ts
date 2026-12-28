/** "Falta preencher: origem, tipo de atendimento". Sem pendência, null (a linha some) */
export function formatMissingFields(labels: string[]): string | null {
  const unique = [...new Set(labels)]
  return unique.length > 0 ? `Falta preencher: ${unique.join(', ')}` : null
}
