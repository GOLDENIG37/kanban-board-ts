import React, { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { Plus, Sun, Moon, LayoutDashboard } from 'lucide-react'
import { KanbanColumn }  from './components/Column/KanbanColumn'
import { KanbanCard }    from './components/Card/KanbanCard'
import { ModalRoot }     from './components/Modal/ModalRoot'
import { useKanbanStore } from './store/kanbanStore'

export default function App() {
  const {
    boards, columns, cards, activeBoardId,
    openModal, moveCard, toggleTheme, theme,
  } = useKanbanStore((s) => ({
    boards:        s.boards,
    columns:       s.columns,
    cards:         s.cards,
    activeBoardId: s.activeBoardId,
    openModal:     s.openModal,
    moveCard:      s.moveCard,
    toggleTheme:   s.toggleTheme,
    theme:         s.theme,
  }))

  const [activeCardId, setActiveCardId] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const board = activeBoardId ? boards[activeBoardId] : null
  const boardColumns = board
    ? board.columnIds.map((id) => columns[id]).filter(Boolean)
    : []

  const handleDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current
    if (data?.type === 'card') setActiveCardId(data.id as string)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setActiveCardId(null)
    if (!over) return

    const activeData = active.data.current
    const overData   = over.data.current

    if (activeData?.type === 'card') {
      const targetColumnId = overData?.columnId ?? over.id as string
      moveCard(active.id as string, over.id as string, targetColumnId)
    }
  }

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event
    if (!over) return
    const activeData = active.data.current
    const overData   = over.data.current
    if (activeData?.type === 'card' && overData?.type === 'column') {
      moveCard(active.id as string, over.id as string, over.id as string)
    }
  }

  const activeCard = activeCardId ? cards[activeCardId] : null

  return (
    <div className={`flex h-screen flex-col bg-[#0f1117] overflow-hidden ${theme === 'dark' ? 'dark' : ''}`}>
      {/* Header */}
      <header className="flex h-14 flex-shrink-0 items-center justify-between border-b border-white/5 bg-surface/80 px-5 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <LayoutDashboard size={18} className="text-accent-blue" />
          <span className="text-sm font-bold text-white">
            {board?.title ?? 'Kanban'}
          </span>
          {board?.description && (
            <span className="hidden text-xs text-gray-500 sm:block">— {board.description}</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => openModal({ type: 'add-column', boardId: activeBoardId ?? '' })}
            className="flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-gray-400 hover:bg-white/5 hover:text-white transition-colors"
          >
            <Plus size={12} /> Add column
          </button>

          <button
            onClick={toggleTheme}
            className="rounded-lg p-2 text-gray-400 hover:bg-white/5 hover:text-white transition-colors"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
          </button>
        </div>
      </header>

      {/* Board */}
      <main className="flex-1 overflow-x-auto overflow-y-hidden">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragOver={handleDragOver}
        >
          <div className="flex h-full items-start gap-5 p-5">
            {boardColumns.map((col) => (
              <KanbanColumn key={col.id} column={col} />
            ))}

            {/* Add column button */}
            <button
              onClick={() => openModal({ type: 'add-column', boardId: activeBoardId ?? '' })}
              className="flex w-72 flex-shrink-0 items-center gap-2 rounded-xl border border-dashed border-white/10 px-5 py-4 text-sm text-gray-600 hover:border-white/20 hover:text-gray-400 transition-colors"
            >
              <Plus size={14} /> New column
            </button>
          </div>

          {/* Drag overlay */}
          <DragOverlay>
            {activeCard && <KanbanCard card={activeCard} overlay />}
          </DragOverlay>
        </DndContext>
      </main>

      {/* Modals */}
      <ModalRoot />
    </div>
  )
}
// keyboard sensor configured with sortableKeyboardCoordinates
