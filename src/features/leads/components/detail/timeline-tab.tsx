'use client'

import {
  Archive,
  ArchiveRestore,
  ArrowRightLeft,
  BadgeDollarSign,
  Building2,
  CheckCircle2,
  CircleSlash,
  ClipboardList,
  Home,
  Link2Off,
  Mail,
  MessageCircle,
  MoreHorizontal,
  Phone,
  Trash2,
  UserX,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import type { LeadTimelineEvent, LeadTimelineKind } from '@/services/leads.service'
import type { TaskType } from '@/types'
import { formatDateTimeBR, formatRelativeTime } from './format'

const INTERACTION_TYPES: TaskType[] = ['ligacao', 'whatsapp', 'email', 'visita']

const TYPE_META: Record<TaskType, { label: string; icon: LucideIcon; bg: string; text: string }> = {
  ligacao: { label: 'Ligação', icon: Phone, bg: '#EBF5FF', text: '#0070F3' },
  whatsapp: { label: 'WhatsApp', icon: MessageCircle, bg: '#E8F5E9', text: '#008A05' },
  email: { label: 'Email', icon: Mail, bg: '#F3E8FF', text: '#7C3AED' },
  visita: { label: 'Visita', icon: Home, bg: '#FFF3E0', text: '#C45800' },
  reuniao: { label: 'Reunião', icon: Users, bg: '#FFF0F2', text: '#FF385C' },
  outro: { label: 'Outro', icon: MoreHorizontal, bg: '#F7F7F7', text: '#767676' },
}

// Eventos do sistema: um ícone e uma cor por tipo (cores do design system)
const EVENT_META: Record<Exclude<LeadTimelineKind, 'interaction'>, { icon: LucideIcon; bg: string; text: string }> = {
  stage_change: { icon: ArrowRightLeft, bg: '#F3E8FF', text: '#7C3AED' },
  task_created: { icon: ClipboardList, bg: '#EBF5FF', text: '#0070F3' },
  task_completed: { icon: CheckCircle2, bg: '#E8F5E9', text: '#008A05' },
  property_linked: { icon: Building2, bg: '#FFF0F2', text: '#E31C5F' },
  property_unlinked: { icon: Link2Off, bg: '#F7F7F7', text: '#767676' },
  sale_registered: { icon: BadgeDollarSign, bg: '#E8F5E9', text: '#008A05' },
  sale_cancelled: { icon: CircleSlash, bg: '#FFEBEE', text: '#D93B30' },
  lead_archived: { icon: Archive, bg: '#FFF3E0', text: '#C45800' },
  lead_restored: { icon: ArchiveRestore, bg: '#EBF5FF', text: '#0070F3' },
  lead_anonymized: { icon: UserX, bg: '#FFEBEE', text: '#D93B30' },
}

type TimelineFilter = 'todos' | 'interacoes'

function interactionMeta(type: string | undefined) {
  return TYPE_META[(type as TaskType) in TYPE_META ? (type as TaskType) : 'outro']
}

export function TimelineTab({
  events,
  isLoading,
  isSaving,
  onCreate,
  onDelete,
}: {
  events: LeadTimelineEvent[]
  isLoading?: boolean
  isSaving?: boolean
  onCreate: (data: { type: TaskType; notes: string }) => void
  onDelete: (interactionId: string) => void
}) {
  const [selectedType, setSelectedType] = useState<TaskType>('ligacao')
  const [notes, setNotes] = useState('')
  const [filter, setFilter] = useState<TimelineFilter>('todos')

  const visible = filter === 'interacoes' ? events.filter((event) => event.kind === 'interaction') : events

  function handleSave() {
    const text = notes.trim()
    if (!text) return
    onCreate({ type: selectedType, notes: text })
    setNotes('')
  }

  return (
    <div className="space-y-4">
      <div className="rounded-[16px] border-[0.5px] border-line bg-paper p-4">
        <textarea
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Registrar interação..."
          rows={2}
          className="w-full resize-none rounded-[12px] border-[1.5px] border-line bg-paper px-3 py-2.5 text-base text-brand outline-none transition-colors placeholder:text-muted-foreground focus:border-brand sm:text-[15px]"
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {INTERACTION_TYPES.map((type) => {
              const meta = TYPE_META[type]
              const Icon = meta.icon
              const isSelected = selectedType === type
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSelectedType(type)}
                  className={`flex min-h-9 items-center gap-1.5 rounded-full border-[1.5px] px-3 py-1.5 text-xs font-medium transition-colors ${
                    isSelected
                      ? 'border-brand bg-line text-brand'
                      : 'border-line text-muted-foreground hover:border-line-strong'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {meta.label}
                </button>
              )
            })}
          </div>
          <button
            type="button"
            onClick={handleSave}
            disabled={notes.trim() === '' || isSaving}
            className="h-11 rounded-[8px] bg-brand px-4 text-sm font-medium text-paper transition-colors hover:bg-ink disabled:cursor-not-allowed disabled:opacity-50 sm:h-9"
          >
            {isSaving ? 'Salvando...' : 'Salvar'}
          </button>
        </div>
      </div>

      <div className="flex gap-1 rounded-[8px] border-[0.5px] border-line bg-paper p-1 sm:w-fit" role="group" aria-label="Filtrar linha do tempo">
        {(
          [
            { value: 'todos', label: 'Tudo' },
            { value: 'interacoes', label: 'Só interações' },
          ] as const
        ).map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={filter === option.value}
            onClick={() => setFilter(option.value)}
            className={`min-h-9 flex-1 rounded-[6px] px-3 text-sm font-medium transition-colors sm:flex-none ${
              filter === option.value ? 'bg-line text-brand' : 'text-muted-foreground hover:bg-canvas'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-16 rounded-[16px]" />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((event) => {
            if (event.kind === 'interaction') {
              const meta = interactionMeta(event.interactionType)
              const Icon = meta.icon
              return (
                <div
                  key={event.id}
                  className="group flex items-start gap-3 rounded-[16px] border-[0.5px] border-line bg-paper p-4 transition-colors hover:border-brand"
                >
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                    style={{ backgroundColor: meta.bg, color: meta.text }}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-medium text-brand">
                        {meta.label} · {event.actor?.name ?? 'Sistema'}{' '}
                        <span className="font-normal text-muted-foreground" title={formatDateTimeBR(event.occurredAt)}>
                          · {formatRelativeTime(event.occurredAt)}
                        </span>
                      </p>
                      {event.interactionId && (
                        <button
                          type="button"
                          aria-label="Excluir interação"
                          onClick={() => onDelete(event.interactionId as string)}
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] text-muted-foreground hover:bg-[#FFEBEE] hover:text-danger sm:hidden sm:group-hover:flex"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    {event.detail && <p className="mt-1 break-words text-sm text-muted-foreground">{event.detail}</p>}
                  </div>
                </div>
              )
            }

            const meta = EVENT_META[event.kind]
            const Icon = meta.icon
            return (
              <div key={event.id} className="flex items-start gap-3 px-1">
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                  style={{ backgroundColor: meta.bg, color: meta.text }}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1 pt-1">
                  <p className="text-sm text-brand">{event.title}</p>
                  {event.detail && <p className="mt-0.5 break-words text-sm text-muted-foreground">“{event.detail}”</p>}
                  <p className="mt-0.5 text-xs text-muted-foreground" title={formatDateTimeBR(event.occurredAt)}>
                    {event.actor ? `${event.actor.name} · ` : ''}
                    {formatRelativeTime(event.occurredAt)}
                  </p>
                </div>
              </div>
            )
          })}

          {visible.length === 0 && (
            <p className="rounded-[16px] border-[0.5px] border-dashed border-line p-6 text-center text-sm text-muted-foreground">
              {filter === 'interacoes'
                ? 'Nenhuma interação registrada ainda. Use o campo acima para registrar a primeira.'
                : 'Nada na linha do tempo ainda. Registre a primeira interação no campo acima.'}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
