'use client'

import type { ReactNode } from 'react'
import { Info } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

/**
 * Ícone de informação com explicação curta. Popover (não Tooltip): abre no toque no celular e no hover no desktop,
 * igual ao do Kanban. Área de toque de 44px sem empurrar o texto ao lado
 */
export function InfoHint({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Popover>
      <PopoverTrigger
        openOnHover
        delay={150}
        render={
          <button
            type="button"
            aria-label={label}
            className="-m-2.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-brand"
          />
        }
      >
        <Info className="h-3.5 w-3.5" />
      </PopoverTrigger>
      <PopoverContent side="bottom" align="start" className="w-72 bg-ink px-3 py-2 text-xs text-paper ring-0">
        {children}
      </PopoverContent>
    </Popover>
  )
}
