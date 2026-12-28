'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ListTodo, MoreVertical } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { daysSince, formatCurrency, getInitials } from '@/lib/utils'
import type { Lead } from '@/types'
import { WhatsAppPickerDialog } from '@/features/mensagens/components/whatsapp-button'
import { funnelStagesService } from '@/services/funnel-stages.service'
import { leadSourceMeta } from './sources'
import { LEAD_URGENCY_META } from './lead-form/options'
import { resolveLeadStage, type ApiFunnelStage } from './api-mapper'
import { DocsChip } from '@/features/documentos/components/docs-chip'
import { useMoveLeadToStage } from './use-move-lead-to-stage'
import { MoveStageDialog } from './components/move-stage-dialog'
import { pluralizar } from '@/lib/pluralizar'

const MAX_VISIBLE_TAGS = 2

export function LeadCard({ lead }: { lead: Lead }) {
  const router = useRouter()
  const [isMoveDialogOpen, setIsMoveDialogOpen] = useState(false)
  const [isWhatsAppOpen, setIsWhatsAppOpen] = useState(false)
  const { moveLead } = useMoveLeadToStage()

  const { data: stages } = useQuery<ApiFunnelStage[]>({
    queryKey: ['funnel-stages'],
    queryFn: funnelStagesService.findAll,
  })

  const source = leadSourceMeta(lead.source)
  const SourceIcon = source.icon
  const days = daysSince(lead.lastContactAt ?? lead.createdAt)
  const isStale = days > 2
  const urgency = lead.urgency ? LEAD_URGENCY_META[lead.urgency] : null
  const tags = lead.tags ?? []
  const visibleTags = tags.slice(0, MAX_VISIBLE_TAGS)
  const hiddenTagsCount = tags.length - visibleTags.length
  const currentStage = resolveLeadStage(lead, stages ?? [])

  return (
    <>
    <div
      role="link"
      tabIndex={0}
      onClick={() => router.push(`/leads/${lead.id}`)}
      onKeyDown={(event) => {
        if (event.key === 'Enter') router.push(`/leads/${lead.id}`)
      }}
      className="group relative block cursor-pointer rounded-[16px] border-[0.5px] border-line bg-paper p-4 transition-colors hover:border-brand"
    >
      <div className="absolute right-3 top-3 flex items-center gap-1">
        {lead.hasPendingTask && (
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-line text-brand">
            <ListTodo className="h-3.5 w-3.5" />
          </span>
        )}
        <DropdownMenu>
          <DropdownMenuTrigger
            onPointerDown={(event) => event.stopPropagation()}
            onMouseDown={(event) => event.stopPropagation()}
            onTouchStart={(event) => event.stopPropagation()}
            onClick={(event) => event.stopPropagation()}
            render={
              <button
                type="button"
                aria-label="Mais opções"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-muted-foreground hover:bg-canvas hover:text-brand"
              />
            }
          >
            <MoreVertical className="h-3.5 w-3.5" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            onClick={(event) => event.stopPropagation()}
            onPointerDown={(event) => event.stopPropagation()}
            onMouseDown={(event) => event.stopPropagation()}
            onTouchStart={(event) => event.stopPropagation()}
          >
            <DropdownMenuItem onClick={() => setIsMoveDialogOpen(true)}>Mover para...</DropdownMenuItem>
            <DropdownMenuItem onClick={() => setIsWhatsAppOpen(true)}>Enviar WhatsApp</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <p className="pr-14 text-sm font-medium text-brand">{lead.name}</p>

      <div className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
        <SourceIcon className="h-3.5 w-3.5" />
        {source.label}
      </div>

      {(urgency || lead.docs) && (
        <div className="mt-2 flex flex-wrap items-center gap-1">
          {urgency && (
            <span
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium"
              style={{ backgroundColor: urgency.bg, color: urgency.text }}
            >
              {urgency.emoji} {urgency.label}
            </span>
          )}
          <DocsChip docs={lead.docs} />
        </div>
      )}

      <p className="mt-2 text-sm font-semibold text-brand">
        {formatCurrency(lead.interestValue ?? 0)}
      </p>

      {tags.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-1">
          {visibleTags.map((tag) => (
            <span
              key={tag.id}
              className="rounded-full bg-canvas px-2 py-0.5 text-[11px] font-medium text-muted-foreground"
            >
              {tag.label}
            </span>
          ))}
          {hiddenTagsCount > 0 && (
            <span className="rounded-full bg-canvas px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
              +{hiddenTagsCount}
            </span>
          )}
        </div>
      )}

      <div className="mt-3 flex items-center gap-2">
        <Avatar size="sm">
          <AvatarFallback className="bg-line text-brand">
            {getInitials(lead.ownerName)}
          </AvatarFallback>
        </Avatar>
        <span className="truncate text-xs text-muted-foreground">{lead.ownerName}</span>
      </div>

      <p className={`mt-2 text-xs ${isStale ? 'font-medium text-warning' : 'text-muted-foreground'}`}>
        {days === 0 ? 'Contato hoje' : `Sem contato há ${pluralizar(days, 'dia', 'dias')}`}
      </p>
    </div>
    <MoveStageDialog
      open={isMoveDialogOpen}
      onOpenChange={setIsMoveDialogOpen}
      stages={stages ?? []}
      currentStageId={currentStage?.id}
      onSelect={(stage) => moveLead(lead, stage)}
    />
    {/* Portais propagam eventos pela árvore do React: sem isso, selecionar texto arrastaria o card */}
    <div
      onPointerDown={(event) => event.stopPropagation()}
      onMouseDown={(event) => event.stopPropagation()}
      onTouchStart={(event) => event.stopPropagation()}
    >
      <WhatsAppPickerDialog lead={lead} open={isWhatsAppOpen} onOpenChange={setIsWhatsAppOpen} />
    </div>
    </>
  )
}
