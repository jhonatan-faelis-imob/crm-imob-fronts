'use client'

import { Building2, Home, Search } from 'lucide-react'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { mapApiPropertyToProperty, type ApiProperty } from '@/features/empreendimentos/api'
import { propertiesService } from '@/services/properties.service'
import type { Property } from '@/types'
import { LinkedPropertyCard } from './linked-property-card'

export function LinkPropertyDialog({
  open,
  onOpenChange,
  excludeIds,
  onLink,
  onCreate,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  excludeIds: string[]
  onLink: (property: Property) => void
  /** Sem resultado: cadastra ali mesmo (o novo imóvel já entra vinculado) */
  onCreate: (kind: 'empreendimento' | 'revenda') => void
}) {
  const [query, setQuery] = useState('')

  const { data, isLoading } = useQuery<{ data: ApiProperty[] }>({
    queryKey: ['properties', 'search', query],
    queryFn: () => propertiesService.findAll({ search: query, limit: '20' }),
    enabled: open,
  })

  const excluded = new Set(excludeIds)
  const results = (data?.data ?? []).map(mapApiPropertyToProperty).filter((property) => !excluded.has(property.id))

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen: boolean) => {
        onOpenChange(nextOpen)
        if (!nextOpen) setQuery('')
      }}
    >
      <DialogContent className="flex max-h-[80vh] w-[calc(100%-2rem)] max-w-lg flex-col gap-0 rounded-2xl border-[0.5px] border-line bg-paper p-0 ring-0">
        <DialogHeader className="shrink-0 gap-1 border-b-[0.5px] border-line p-4 pr-12 sm:p-6 sm:pr-14">
          <DialogTitle>Vincular imóvel ou empreendimento</DialogTitle>
          <DialogDescription>Busque pelo nome, cidade ou código.</DialogDescription>
        </DialogHeader>

        <div className="shrink-0 border-b-[0.5px] border-line p-4 sm:p-6">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar por nome, cidade ou código..."
              className="w-full rounded-[12px] border-[1.5px] border-line bg-paper py-2.5 pl-9 pr-3 text-[15px] text-brand outline-none placeholder:text-muted-foreground focus:border-brand"
            />
          </div>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-6">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-[16px]" />)
          ) : (
            <>
              {results.map((property) => (
                <LinkedPropertyCard
                  key={property.id}
                  property={property}
                  action={
                    <button
                      type="button"
                      onClick={() => onLink(property)}
                      className="shrink-0 rounded-[8px] bg-brand px-3 py-1.5 text-xs font-medium text-paper transition-colors hover:bg-ink"
                    >
                      Vincular
                    </button>
                  }
                />
              ))}
              {results.length === 0 && (
                <div className="rounded-[16px] border-[0.5px] border-dashed border-line p-6 text-center">
                  <p className="text-sm text-muted-foreground">
                    {query.trim()
                      ? 'Nenhum imóvel encontrado com essa busca.'
                      : 'Nenhum imóvel disponível para vincular ainda.'}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">Cadastre agora: ele já entra vinculado a este lead.</p>
                  <div className="mt-4 flex flex-col justify-center gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => onCreate('revenda')}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-[8px] bg-brand px-4 text-sm font-medium text-paper transition-colors hover:bg-ink sm:h-10"
                    >
                      <Home className="h-4 w-4" />
                      Cadastrar imóvel
                    </button>
                    <button
                      type="button"
                      onClick={() => onCreate('empreendimento')}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-[8px] border-[1.5px] border-line px-4 text-sm font-medium text-brand transition-colors hover:bg-canvas sm:h-10"
                    >
                      <Building2 className="h-4 w-4" />
                      Cadastrar empreendimento
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
