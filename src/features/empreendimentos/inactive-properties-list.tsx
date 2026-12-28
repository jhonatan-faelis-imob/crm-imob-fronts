'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArchiveRestore, Building2, RotateCcw } from 'lucide-react'
import { EmptyState } from '@/components/ui/empty-state'
import { Skeleton } from '@/components/ui/skeleton'
import { toast } from '@/components/ui/toast'
import { pluralizar } from '@/lib/pluralizar'
import { propertiesService } from '@/services/properties.service'
import { mapApiPropertyToProperty, type ApiProperty } from './api'
import { propertyLabel } from './property-code'

/** Filtro "Desativados" da tela de Imóveis. Restaurar volta active = true; vendido continua vendido */
export function InactivePropertiesList({ canRestore, onBack }: { canRestore: boolean; onBack: () => void }) {
  const queryClient = useQueryClient()
  const { data, isLoading } = useQuery<{ data: ApiProperty[] }>({
    queryKey: ['properties', 'inactive'],
    queryFn: () => propertiesService.findAll({ inactive: 'true', limit: '100' }),
  })
  const properties = (data?.data ?? []).map((item) => ({ api: item, property: mapApiPropertyToProperty(item) }))

  const restore = useMutation({
    mutationFn: (id: string) => propertiesService.restore(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['properties'] })
      queryClient.invalidateQueries({ queryKey: ['lead'] })
      toast.add({ title: 'Imóvel restaurado', type: 'success' })
    },
    onError: () => toast.add({ title: 'Não foi possível restaurar o imóvel', type: 'error' }),
  })

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-16 rounded-[16px]" />
        ))}
      </div>
    )
  }

  if (properties.length === 0) {
    return (
      <EmptyState
        icon={<ArchiveRestore className="h-6 w-6" />}
        title="Nenhum imóvel desativado"
        description="Imóveis desativados (e revendas vendidas) aparecem aqui, com a opção de restaurar."
        action={{ label: 'Voltar para os ativos', onClick: onBack }}
      />
    )
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">{pluralizar(properties.length, 'imóvel desativado', 'imóveis desativados')}</p>
      <ul className="space-y-2">
        {properties.map(({ api, property }) => (
          <li key={property.id} className="flex items-center gap-3 rounded-[16px] border-[0.5px] border-line bg-paper p-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-line text-brand">
              <Building2 className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate text-sm font-medium text-brand">{propertyLabel(property.title, property.code)}</p>
                {api.sold && (
                  <span className="rounded-full bg-[#E8F5E9] px-2 py-0.5 text-[11px] font-medium text-success">Vendido</span>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {property.kind === 'revenda' ? 'Revenda' : 'Empreendimento'} · {property.city}
              </p>
            </div>
            {canRestore && (
              <button
                type="button"
                onClick={() => restore.mutate(property.id)}
                disabled={restore.isPending && restore.variables === property.id}
                className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-[8px] border-[1.5px] border-line px-3 text-sm font-medium text-brand transition-colors hover:bg-canvas disabled:opacity-60 sm:h-9"
              >
                <RotateCcw className="h-4 w-4" />
                Restaurar
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
