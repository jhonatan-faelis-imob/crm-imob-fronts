import api from '@/lib/api'
import type { MyDayReasonCode, MyDayResponse, MyDaySummary } from '@/types'

export const myDayService = {
  // reason: só os itens com esse motivo, filtrados no servidor antes do limit (o summary continua sobre todos)
  get: async (params?: { limit?: number; userId?: string; reason?: MyDayReasonCode }) => {
    const { data } = await api.get<MyDayResponse>('/my-day', { params })
    return data
  },
  getSummary: async () => {
    const { data } = await api.get<MyDaySummary>('/my-day/summary')
    return data
  },
}
