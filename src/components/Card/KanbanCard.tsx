import React from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { AlertCircle, Calendar, CheckSquare, MoreHorizontal } from 'lucide-react'
import type { Card, Priority } from '@/types'
import { useKanbanStore } from '@/store/kanbanStore'
import { format } from 'date-fns'

const PRIORITY_STYLES: Record<Priority, string> = {
  low:      'bg-gray-500/20 text-gray-400',
  medium:   'bg-blue-500/20 text-blue-400',
  high:     'bg-amber-500/20 text-amber-400',
  critical: 'bg-red-500/20 text-red-400',
}

const PRIORITY_DOT: Record<Priority, string> = {
  low: 'bg-gray-400', medium: 'bg-blue-400', high: 'bg-amber-400', critical: 'bg-red-400',
}

interface KanbanCardProps {
  card:    Card
  overlay?: boolean
}

export const KanbanCard: React.FC<KanbanCardProps> = ({ card, overlay }) => {
  const openModal = useKanbanStore((s) => s.openModal)

  const {
    attributes, listeners, setNodeRef,
    transform, transition, isDragging,
  } = useSortable({
    id:   card.id,
    data: { type: 'card', id: card.id, columnId: card.columnId },
  })

  const style = {
    transform:  CSS.Transform.toString(transform),
    transition,
  }

  const completedSubtasks = card.subtasks.filter((s) => s.completed).length
  const totalSubtasks     = card.subtasks.length

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => !isDragging && openModal({ type: 'view-card', cardId: card.id })}
      className={`group rounded-lg border bg-surface-2 p-4 shadow-sm transition-all cursor-grab active:cursor-grabbing
        ${isDragging || overlay
          ? 'border-white/20 shadow-xl opacity-90 scale-[1.02]'
          : 'border-white/5 hover:border-white/15 hover:shadow-md'
        }`}
      role="button"
      tabIndex={0}
      aria-label={`Card: ${card.title}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          openModal({ type: 'view-card', cardId: card.id })
        }
      }}
    >
      {/* Priority indicator */}
      <div className="mb-2 flex items-center justify-between">
        <span className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs font-medium ${PRIORITY_STYLES[card.priority]}`}>
          <span className={`h-1.5 w-1.5 rounded-full ${PRIORITY_DOT[card.priority]}`} />
          {card.priority}
        </span>
        <button
          onClick={(e) => {
            e.stopPropagation()
            openModal({ type: 'edit-card', cardId: card.id })
          }}
          className="rounded p-0.5 text-gray-600 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-white/5 hover:text-gray-300"
          aria-label="Edit card"
        >
          <MoreHorizontal size={14} />
        </button>
      </div>

      {/* Title */}
      <p className="mb-2 text-sm font-medium leading-snug text-white">{card.title}</p>

      {/* Description preview */}
      {card.description && (
        <p className="mb-3 line-clamp-2 text-xs leading-relaxed text-gray-500">{card.description}</p>
      )}

      {/* Footer */}
      <div className="flex items-center gap-3 text-gray-500">
        {totalSubtasks > 0 && (
          <span className={`flex items-center gap-1 text-xs ${completedSubtasks === totalSubtasks ? 'text-accent-green' : ''}`}>
            <CheckSquare size={11} />
            {completedSubtasks}/{totalSubtasks}
          </span>
        )}

        {card.dueDate && (
          <span className="flex items-center gap-1 text-xs">
            <Calendar size={11} />
            {format(new Date(card.dueDate), 'MMM d')}
          </span>
        )}

        {card.priority === 'critical' && (
          <AlertCircle size={11} className="ml-auto text-red-400" />
        )}
      </div>
    </div>
  )
}
// aria-label added to all card buttons
