'use client'

import { useState } from 'react'
import { Check, ChevronDown, Search } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'

export interface SearchableOption {
  value: string
  label: string
}

function normalize(text: string) {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
}

/**
 * Select com busca (Popover + campo de texto). As opções fixas ficam no topo e não são filtradas pela busca.
 * Busca ignora acentos e maiúsculas
 */
export function SearchableSelect({
  value,
  onChange,
  options,
  fixedOptions = [],
  placeholder,
  searchPlaceholder = 'Buscar',
  emptyText = 'Nada encontrado',
  isLoading,
  ariaLabel,
  className,
}: {
  value: string
  onChange: (value: string) => void
  options: SearchableOption[]
  fixedOptions?: SearchableOption[]
  placeholder: string
  searchPlaceholder?: string
  emptyText?: string
  isLoading?: boolean
  ariaLabel?: string
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const [term, setTerm] = useState('')
  const needle = normalize(term.trim())
  const visible = needle ? options.filter((option) => normalize(option.label).includes(needle)) : options
  const selected = [...fixedOptions, ...options].find((option) => option.value === value)

  function select(next: string) {
    onChange(next)
    setOpen(false)
    setTerm('')
  }

  const optionClassName =
    'flex min-h-11 w-full items-center justify-between gap-2 rounded-[8px] px-3 py-1.5 text-left text-sm text-brand hover:bg-canvas sm:min-h-9'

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
            aria-label={ariaLabel}
            className={cn(
              'flex items-center justify-between gap-2 rounded-[8px] border-[1.5px] border-line bg-paper px-3 py-2 text-left text-sm text-brand outline-none focus:border-brand',
              className,
            )}
          />
        }
      >
        <span className="truncate">{selected?.label ?? placeholder}</span>
        <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72 bg-paper p-1">
        <div className="relative p-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder={searchPlaceholder}
            autoComplete="off"
            className="w-full rounded-[8px] border-[1.5px] border-line bg-paper py-2 pl-9 pr-3 text-base text-brand outline-none placeholder:text-muted-foreground focus:border-brand sm:text-sm"
          />
        </div>
        <div className="max-h-72 overflow-y-auto">
          {!needle &&
            fixedOptions.map((option) => (
              <button key={option.value} type="button" onClick={() => select(option.value)} className={optionClassName}>
                <span>{option.label}</span>
                {value === option.value && <Check className="h-4 w-4 shrink-0" />}
              </button>
            ))}
          {!needle && fixedOptions.length > 0 && <div className="mx-2 my-1 border-t-[0.5px] border-line" />}
          {isLoading ? (
            <p className="px-3 py-2.5 text-sm text-muted-foreground">Carregando...</p>
          ) : visible.length === 0 ? (
            <p className="px-3 py-2.5 text-sm text-muted-foreground">{emptyText}</p>
          ) : (
            visible.map((option) => (
              <button key={option.value} type="button" onClick={() => select(option.value)} className={optionClassName}>
                <span className="truncate">{option.label}</span>
                {value === option.value && <Check className="h-4 w-4 shrink-0" />}
              </button>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
