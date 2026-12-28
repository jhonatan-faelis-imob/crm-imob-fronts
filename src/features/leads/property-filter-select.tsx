'use client'

import { useState } from 'react'
import { Check, ChevronDown, Search } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { propertyLabel } from '@/features/empreendimentos/property-code'
import { cn } from '@/lib/utils'

export type PropertyFilterValue = 'todos' | 'com_imovel' | 'sem_imovel' | (string & {})

export interface PropertyFilterOption {
  id: string
  title: string
  code?: string | null
  kind: string
}

const FIXED_OPTIONS: { value: PropertyFilterValue; label: string }[] = [
  { value: 'todos', label: 'Qualquer um' },
  { value: 'com_imovel', label: 'Com imóvel vinculado' },
  { value: 'sem_imovel', label: 'Sem imóvel vinculado' },
]

function normalize(text: string) {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
}

export function propertyFilterLabel(value: PropertyFilterValue, properties: PropertyFilterOption[]) {
  const fixed = FIXED_OPTIONS.find((option) => option.value === value)
  if (fixed) return value === 'todos' ? 'Empreendimento: qualquer um' : fixed.label
  const property = properties.find((option) => option.id === value)
  return property ? propertyLabel(property.title, property.code) : 'Imóvel selecionado'
}

// Select buscável: as três opções fixas no topo, depois os imóveis ativos (filtrados pelo título ou código)
export function PropertyFilterSelect({
  value,
  onChange,
  properties,
  isLoading,
  className,
}: {
  value: PropertyFilterValue
  onChange: (value: PropertyFilterValue) => void
  properties: PropertyFilterOption[]
  isLoading?: boolean
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const [term, setTerm] = useState('')
  const needle = normalize(term.trim())
  const visible = needle
    ? properties.filter((property) => normalize(`${property.title} ${property.code ?? ''}`).includes(needle))
    : properties

  function select(next: PropertyFilterValue) {
    onChange(next)
    setOpen(false)
    setTerm('')
  }

  const optionClassName =
    'flex min-h-11 w-full items-center justify-between gap-2 rounded-[8px] px-3 py-1.5 text-left text-sm text-brand hover:bg-canvas'

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) setTerm('')
      }}
    >
      <PopoverTrigger
        render={
          <button
            type="button"
            className={cn(
              'flex items-center justify-between gap-2 rounded-[8px] border-[1.5px] border-line bg-paper px-3 py-2 text-left text-sm text-brand outline-none focus:border-brand',
              className,
            )}
          />
        }
      >
        <span className="truncate">{propertyFilterLabel(value, properties)}</span>
        <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 bg-paper p-1">
        <div className="relative p-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Buscar imóvel"
            autoComplete="off"
            className="w-full rounded-[8px] border-[1.5px] border-line bg-paper py-2 pl-9 pr-3 text-base text-brand outline-none placeholder:text-muted-foreground focus:border-brand sm:text-sm"
          />
        </div>
        <div className="max-h-72 overflow-y-auto">
          {!needle &&
            FIXED_OPTIONS.map((option) => (
              <button key={option.value} type="button" onClick={() => select(option.value)} className={optionClassName}>
                <span>{option.label}</span>
                {value === option.value && <Check className="h-4 w-4 shrink-0" />}
              </button>
            ))}
          {!needle && <div className="mx-2 my-1 border-t-[0.5px] border-line" />}
          {isLoading ? (
            <p className="px-3 py-2.5 text-sm text-muted-foreground">Carregando imóveis...</p>
          ) : visible.length === 0 ? (
            <p className="px-3 py-2.5 text-sm text-muted-foreground">Nenhum imóvel encontrado</p>
          ) : (
            visible.map((property) => (
              <button key={property.id} type="button" onClick={() => select(property.id)} className={optionClassName}>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate">{propertyLabel(property.title, property.code)}</span>
                  <span className="text-xs text-muted-foreground">
                    {property.kind === 'revenda' ? 'Revenda' : 'Empreendimento'}
                  </span>
                </span>
                {value === property.id && <Check className="h-4 w-4 shrink-0" />}
              </button>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
