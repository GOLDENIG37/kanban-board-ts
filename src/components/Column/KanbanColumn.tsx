import React from 'react'
import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { Plus, MoreHorizontal } from 'lucide-react'
import { KanbanCard } from '../Card/KanbanCard'
import { useKanbanStore } from '@/store/kanbanStore'
import type { Column } from '@/types'

interface KanbanColumnProps {
  column: Column
}

export const KanbanColumn: React.FC<KanbanColumnProps> = ({ column }) => {
  const { cards, openModal } = useKanbanStore((s) => ({
    cards:     s.cards,
    openModal: s.openModal,
  }))

  const columnCards = column.cardIds
    .map((id) => cards[id])
    .filter(Boolean)

  const { setNodeRef, isOver } = useDroppable({
    id:   column.id,
    data: { type: 'column', columnId: column.id },
  })

  return (
    <div className="flex w-72 flex-shrink-0 flex-col">
      {/* Column header */}
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 rounded-full flex-shrink-0"
            style={{ background: column.color }}
          />
          <h3 className="text-sm font-semibold text-white">{column.title}</h3>
          <span className="rounded-full bg-white/5 px-2 py-0.5 text-xs text-gray-400">
            {columnCards.length}
          </span>
        </div>
        <button
          onClick={() => openModal({ type: 'edit-card', cardId: '' })}
          className="rounded p-1 text-gray-500 hover:bg-white/5 hover:text-gray-300 transition-colors"
          aria-label={`Column options for ${column.title}`}
        >
          <MoreHorizontal size={14} />
        </button>
      </div>

      {/* Card list — droppable */}
      <SortableContext items={column.cardIds} strategy={verticalListSortingStrategy}>
        <div
          ref={setNodeRef}
          className={`flex flex-1 flex-col gap-2.5 rounded-xl p-2 transition-colors min-h-[120px]
            ${isOver ? 'bg-white/[0.04] ring-1 ring-inset ring-white/10' : 'bg-white/[0.02]'}`}
        >
          {columnCards.map((card) => (
            <KanbanCard key={card.id} card={card} />
          ))}

          {/* Empty state */}
          {columnCards.length === 0 && (
            <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-white/5 py-8">
              <p className="text-xs text-gray-600">Drop cards here</p>
            </div>
          )}
        </div>
      </SortableContext>

      {/* Add card button */}
      <button
        onClick={() => openModal({ type: 'add-card', columnId: column.id })}
        className="mt-2.5 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-500 transition-colors hover:bg-white/5 hover:text-gray-300"
      >
        <Plus size={14} />
        Add card
      </button>
    </div>
  )
}
// empty column drop zone shown when no cards
