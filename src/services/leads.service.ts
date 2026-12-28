import api from '@/lib/api'
import type { CadenceResult } from '@/types'

export interface ActiveSale {
  id: string
  saleValue: number
  status: string
  soldAt: string
  brokerId: string | null
}

// PATCH /leads/:id/stage devolve o lead mais `cadence`; o resto do lead segue sem tipo aqui
export interface StageChangeResponse {
  id: string
  funnelStageId: string | null
  cadence?: CadenceResult
}

// POST /leads devolve o lead mais `cadence` (tarefas da etapa inicial)
export interface CreateLeadResponse {
  id: string
  funnelStageId: string | null
  cadence?: CadenceResult
}

// DELETE /leads/:id devolve o lead mais quantas tarefas pendentes foram canceladas junto
export interface ArchiveLeadResponse {
  id: string
  cancelledTasks?: number
}

export type LeadTimelineKind =
  | 'interaction'
  | 'stage_change'
  | 'task_created'
  | 'task_completed'
  | 'property_linked'
  | 'property_unlinked'
  | 'sale_registered'
  | 'sale_cancelled'
  | 'lead_archived'
  | 'lead_restored'
  | 'lead_anonymized'

export interface LeadTimelineEvent {
  id: string
  kind: LeadTimelineKind
  occurredAt: string
  actor: { id: string; name: string } | null
  title: string
  detail: string | null
  interactionType?: string
  interactionId?: string
}

export const leadsService = {
  findAll: async (params?: Record<string, string>) => {
    const { data } = await api.get('/leads', { params })
    return data
  },
  findById: async (id: string) => {
    const { data } = await api.get(`/leads/${id}`)
    return data
  },
  // Sem funnelStageId, o backend põe o lead na primeira etapa do funil e aplica a cadência dela
  create: async (dto: Record<string, unknown>): Promise<CreateLeadResponse> => {
    const { data } = await api.post<CreateLeadResponse>('/leads', dto)
    return data
  },
  update: async (id: string, dto: Record<string, unknown>) => {
    const { data } = await api.patch(`/leads/${id}`, dto)
    return data
  },
  getActiveSale: async (id: string): Promise<ActiveSale | null> => {
    const { data } = await api.get(`/leads/${id}/active-sale`)
    return data || null
  },
  updateStage: async (id: string, funnelStageId: string): Promise<StageChangeResponse> => {
    const { data } = await api.patch<StageChangeResponse>(`/leads/${id}/stage`, { funnelStageId })
    return data
  },
  markAsLost: async (id: string, lostReason: string) => {
    const { data } = await api.patch(`/leads/${id}/lost`, { lostReason })
    return data
  },
  archive: async (id: string): Promise<ArchiveLeadResponse> => {
    const { data } = await api.delete<ArchiveLeadResponse>(`/leads/${id}`)
    return data
  },
  /** Volta o lead arquivado (as tarefas canceladas no arquivamento não voltam) */
  restore: async (id: string) => {
    const { data } = await api.patch(`/leads/${id}/restore`)
    return data
  },
  /** Remoção por anonimização (só diretor). Não existe exclusão definitiva */
  anonymize: async (id: string): Promise<{ id: string; cancelledTasks: number }> => {
    const { data } = await api.post(`/leads/${id}/anonymize`)
    return data
  },
  /** Linha do tempo completa: interações, etapas, tarefas, imóveis, vendas e arquivamento */
  getTimeline: async (id: string): Promise<LeadTimelineEvent[]> => {
    const { data } = await api.get<LeadTimelineEvent[]>(`/leads/${id}/timeline`)
    return data
  },
  analyzeAI: async (id: string) => {
    const { data } = await api.post(`/ai/leads/${id}/analyze`)
    return data
  },
}
