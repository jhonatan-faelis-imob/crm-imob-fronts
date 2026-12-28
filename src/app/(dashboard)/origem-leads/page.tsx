'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Lock } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { EmptyState } from '@/components/ui/empty-state'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from '@/components/ui/toast'
import { canManageCadences } from '@/features/cadencias/constants'
import { LEAD_SOURCES } from '@/features/leads/sources'
import { useHydrated } from '@/lib/use-hydrated'
import { organizationsService } from '@/services/organizations.service'
import { useAuthStore } from '@/store/auth.store'

// Configurações → Cadastro de leads (gerente ou superior, igual ao PATCH /organizations/me/lead-defaults)
export default function OrigemLeadsPage() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const isHydrated = useHydrated()
  const user = useAuthStore((state) => state.user)
  const canManage = isHydrated && canManageCadences(user)
  const [choice, setChoice] = useState<string | null>(null)

  const { data, isLoading } = useQuery({
    queryKey: ['lead-defaults'],
    queryFn: organizationsService.getLeadDefaults,
    enabled: canManage,
  })
  const current = data?.defaultLeadSource ?? 'indicacao'
  const selected = choice ?? current

  const save = useMutation({
    mutationFn: () => organizationsService.updateLeadDefaults({ defaultLeadSource: selected }),
    onSuccess: (saved) => {
      queryClient.setQueryData(['lead-defaults'], saved)
      setChoice(null)
      toast.add({ title: 'Origem padrão salva', type: 'success' })
    },
    onError: () => toast.add({ title: 'Não foi possível salvar', type: 'error' }),
  })

  if (isHydrated && !canManage) {
    return (
      <EmptyState
        icon={<Lock className="h-6 w-6" />}
        title="Acesso restrito"
        description="Só gerentes e diretores mudam a origem padrão do cadastro rápido."
        action={{ label: 'Voltar para Leads', onClick: () => router.push('/leads') }}
      />
    )
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <p className="text-xs font-medium text-muted-foreground">Configurações</p>
        <h1 className="text-[28px] font-semibold text-brand">Cadastro de leads</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Vale para toda a imobiliária. O cadastro rápido (botão + do celular, Leads e Meu dia) já abre com esta origem
          marcada; quem cadastra pode trocar na hora.
        </p>
      </div>

      <div className="rounded-[16px] border-[0.5px] border-line bg-paper p-5">
        <label htmlFor="default-source" className="mb-1.5 block text-[13px] font-medium text-brand">
          Origem padrão do cadastro rápido
        </label>
        {!isHydrated || isLoading ? (
          <Skeleton className="h-11 w-full rounded-[12px]" />
        ) : (
          <select
            id="default-source"
            value={selected}
            onChange={(event) => setChoice(event.target.value)}
            className="w-full rounded-[12px] border-[1.5px] border-line bg-paper px-3 py-2.5 text-base text-brand outline-none focus:border-brand sm:text-[15px]"
          >
            {LEAD_SOURCES.map((source) => (
              <option key={source.value} value={source.value}>
                {source.label}
              </option>
            ))}
          </select>
        )}
        <p className="mt-1.5 text-xs text-muted-foreground">Sem escolha, fica “Indicação”.</p>
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={() => save.mutate()}
            disabled={save.isPending || selected === current}
            className="h-11 rounded-[8px] bg-brand px-4 text-sm font-medium text-paper transition-colors hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60 sm:h-10"
          >
            {save.isPending ? 'Salvando...' : 'Salvar'}
          </button>
        </div>
      </div>
    </div>
  )
}
