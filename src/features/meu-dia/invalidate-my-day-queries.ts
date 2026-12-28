import type { QueryClient } from '@tanstack/react-query'

const AFFECTED_KEYS = [
  'my-day',
  'my-day-summary',
  'tasks',
  'tasks-summary',
  'leads',
  'interactions',
  // Relatórios: interações registradas e taxa de contato
  'reports-contact-activity',
  'goals-auto-fill',
  'dashboard',
  // Seção "Cadência" do detalhe do lead: lista as tarefas automáticas da etapa
  'cadence-lead',
  // Aba Timeline do detalhe do lead (GET /leads/:id/timeline)
  'lead-timeline',
]

export function invalidateMyDayQueries(queryClient: QueryClient, leadId?: string) {
  for (const key of AFFECTED_KEYS) {
    queryClient.invalidateQueries({ queryKey: [key] })
  }
  queryClient.invalidateQueries({ queryKey: leadId ? ['lead', leadId] : ['lead'] })
}
