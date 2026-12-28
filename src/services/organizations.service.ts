import api from '@/lib/api'

export const organizationsService = {
  onboarding: async (dto: {
    orgName: string
    slug: string
    name: string
    email: string
    phone: string
    /** CPF ou CNPJ */
    document: string
    password: string
    /** Termos de Uso e Política de Privacidade: o backend recusa sem true */
    acceptedTerms: boolean
  }) => {
    const { data } = await api.post('/organizations/onboarding', dto)
    return data
  },
  /** Origem já marcada no cadastro rápido de lead ("indicacao" se ninguém mudou) */
  getLeadDefaults: async () => {
    const { data } = await api.get<LeadDefaults>('/organizations/me/lead-defaults')
    return data
  },
  /** Gerente ou superior */
  updateLeadDefaults: async (dto: LeadDefaults) => {
    const { data } = await api.patch<LeadDefaults>('/organizations/me/lead-defaults', dto)
    return data
  },
}

export interface LeadDefaults {
  defaultLeadSource: string
}
