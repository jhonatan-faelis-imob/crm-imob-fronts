import { create } from 'zustand'

interface QuickLeadStore {
  open: boolean
  openQuickLead: () => void
  setOpen: (open: boolean) => void
  /** "Novo lead" completo pedido fora de /leads (ex.: Meu dia): a tela de Leads abre o formulário ao montar */
  fullFormRequested: boolean
  requestFullForm: () => void
  clearFullFormRequest: () => void
}

// Um único "Cadastro rápido" montado no layout do painel; qualquer botão só abre
export const useQuickLeadStore = create<QuickLeadStore>((set) => ({
  open: false,
  openQuickLead: () => set({ open: true }),
  setOpen: (open) => set({ open }),
  fullFormRequested: false,
  requestFullForm: () => set({ fullFormRequested: true }),
  clearFullFormRequest: () => set({ fullFormRequested: false }),
}))
