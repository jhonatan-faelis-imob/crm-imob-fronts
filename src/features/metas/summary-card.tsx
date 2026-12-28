import { Pencil, Trash2 } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { formatGoalValue, formatPercent, getGoalStatusBorderClass } from './calculations'
import { GOAL_SCOPE_BADGE, GOAL_SCOPE_META } from './constants'
import { PaceBadge } from './pace-badge'
import { ProgressBar } from './progress-bar'
import type { GoalSummary } from './types'

export function GoalSummaryCard({
  goal,
  canEdit,
  onEdit,
  onDelete,
}: {
  goal: GoalSummary
  canEdit?: boolean
  onEdit?: () => void
  onDelete?: () => void
}) {
  const pct = goal.target > 0 ? (goal.realized / goal.target) * 100 : 0
  const borderClass = goal.isLoading ? '' : getGoalStatusBorderClass(pct)
  const scopeBadge = GOAL_SCOPE_BADGE[goal.scope]

  return (
    <div
      className={`rounded-[16px] border-[0.5px] border-l-[4px] border-line bg-paper p-5 ${borderClass}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-muted-foreground">{goal.label}</p>
          <span
            className="mt-1.5 inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium"
            style={{ backgroundColor: scopeBadge.bg, color: scopeBadge.text }}
          >
            {GOAL_SCOPE_META[goal.scope]}
          </span>
        </div>
        {canEdit && (
          <div className="-mr-3 -mt-3 flex shrink-0">
            <button
              type="button"
              onClick={onEdit}
              aria-label="Editar meta"
              className="flex h-11 w-11 items-center justify-center rounded-[8px] text-muted-foreground transition-colors hover:bg-canvas hover:text-brand"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onDelete}
              aria-label="Excluir meta"
              className="flex h-11 w-11 items-center justify-center rounded-[8px] text-danger transition-colors hover:bg-[#FFEBEE]"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
      {goal.isLoading ? (
        <div className="mt-2 space-y-2" aria-label="Carregando progresso">
          <Skeleton className="h-9 w-32" />
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-3 h-2 w-full" />
        </div>
      ) : (
        <>
          <p className="mt-2 text-[28px] font-semibold text-brand">
            {formatGoalValue(goal.type, goal.realized)}
          </p>
          <p className="text-xs text-muted-foreground">de {formatGoalValue(goal.type, goal.target)}</p>
          <div className="mt-3 flex items-center justify-between text-xs font-medium text-muted-foreground">
            <span>Progresso</span>
            <span className="flex items-center gap-1.5">
              {goal.pace && <PaceBadge pace={goal.pace} />}
              {formatPercent(pct)}
            </span>
          </div>
          <div className="mt-1.5">
            <ProgressBar value={pct} />
          </div>
        </>
      )}
    </div>
  )
}
