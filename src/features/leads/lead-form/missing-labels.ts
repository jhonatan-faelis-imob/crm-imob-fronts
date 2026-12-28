import type { z } from 'zod'

// Rótulos da tela (em minúsculas), nunca o nome técnico do campo
const LABELS: Record<string, string> = {
  'basic.source': 'origem',
  'basic.name': 'nome completo',
  'basic.phone': 'telefone principal',
  'basic.intent': 'tipo de atendimento',
  'basic.email': 'e-mail válido',
  'extra.rgIssueDate': 'data de emissão do RG (DD/MM/AAAA)',
  'extra.birthDate': 'data de nascimento (DD/MM/AAAA)',
}

/** O que falta (ou está inválido) para salvar o lead, na ordem do formulário e sem repetir */
export function leadMissingLabels(issues: readonly Pick<z.ZodIssue, 'path' | 'message'>[]): string[] {
  const labels = issues.map((issue) => {
    const key = issue.path.map(String).join('.')
    if (LABELS[key]) return LABELS[key]
    if (issue.path[0] === 'preponents') return 'dados do preponente'
    return issue.message.toLowerCase()
  })
  return [...new Set(labels)]
}
