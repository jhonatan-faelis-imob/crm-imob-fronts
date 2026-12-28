'use client'

import Link from 'next/link'
import { ArrowLeft, MoreVertical, Pencil } from 'lucide-react'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { ConfirmDialog } from '@/components/ui/confirm-dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { Lead } from '@/types'
import { WhatsAppButton } from '@/features/mensagens/components/whatsapp-button'
import { funnelStagesService } from '@/services/funnel-stages.service'
import { resolveLeadStage, type ApiFunnelStage } from '../../api-mapper'
import { StagePopover } from '../stage-popover'
import { LEAD_URGENCY_META } from '../../lead-form/options'

export function DetailHeader({
  lead,
  onEdit,
  onTransfer,
  onMarkAsLost,
  onArchive,
  onRemove,
  onSelectStage,
}: {
  lead: Lead
  onEdit: () => void
  onTransfer: () => void
  onMarkAsLost: () => void
  onArchive: () => void
  /** Só para diretor: remoção por anonimização (LGPD) */
  onRemove?: () => void
  onSelectStage: (stage: ApiFunnelStage) => void
}) {
  const [showArchiveConfirm, setShowArchiveConfirm] = useState(false)

  const { data: stages } = useQuery<ApiFunnelStage[]>({
    queryKey: ['funnel-stages'],
    queryFn: funnelStagesService.findAll,
  })
  const currentStage = resolveLeadStage(lead, stages ?? [])
  const urgency = lead.urgency ? LEAD_URGENCY_META[lead.urgency] : null

  return (
    <div className="space-y-3">
      <Link
        href="/leads"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-brand"
      >
        <ArrowLeft className="h-4 w-4" />
        Leads
      </Link>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-[28px] font-semibold text-brand">{lead.name}</h1>
          <StagePopover stages={stages ?? []} currentStage={currentStage} onSelect={onSelectStage} />
          {urgency && (
            <span
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium"
              style={{ backgroundColor: urgency.bg, color: urgency.text }}
            >
              {urgency.emoji} {urgency.label}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
          <WhatsAppButton lead={lead} />
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center gap-2 rounded-[8px] border-[1.5px] border-brand px-4 py-2.5 text-sm font-medium text-brand transition-colors hover:bg-canvas"
          >
            <Pencil className="h-4 w-4" />
            Editar lead
          </button>

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <button
                  type="button"
                  aria-label="Mais opções"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] border-[0.5px] border-line text-muted-foreground hover:bg-canvas"
                />
              }
            >
              <MoreVertical className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onTransfer}>Transferir corretor</DropdownMenuItem>
              <DropdownMenuItem onClick={onMarkAsLost}>Marcar como perdido</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setShowArchiveConfirm(true)} variant="destructive">
                Arquivar
              </DropdownMenuItem>
              {onRemove && (
                <DropdownMenuItem onClick={onRemove} variant="destructive">
                  Remover dados (LGPD)
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <ConfirmDialog
        open={showArchiveConfirm}
        onOpenChange={setShowArchiveConfirm}
        title="Arquivar lead?"
        description={
          <>
            <strong>{lead.name}</strong> sai do funil e da lista de leads, e as tarefas pendentes dele são
            canceladas. Dá para restaurar pelo filtro Arquivados da tela de Leads.
          </>
        }
        confirmLabel="Sim, arquivar"
        onConfirm={() => {
          setShowArchiveConfirm(false)
          onArchive()
        }}
      />
    </div>
  )
}
