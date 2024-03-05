import React, { useEffect } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, Plus, Trash2, CheckSquare, Square } from 'lucide-react'
import { useKanbanStore } from '@/store/kanbanStore'
import type { Priority, CardFormValues } from '@/types'

// ─── Zod schema ───────────────────────────────────────────────────────────────

const cardSchema = z.object({
  title:       z.string().min(1, 'Title is required').max(100, 'Keep it under 100 characters'),
  description: z.string().max(500).optional().default(''),
  priority:    z.enum(['low', 'medium', 'high', 'critical']),
  dueDate:     z.string().optional().default(''),
  subtasks:    z.array(z.object({ title: z.string().min(1) })).optional().default([]),
})

// ─── View Card modal ──────────────────────────────────────────────────────────

const PRIORITY_COLORS: Record<Priority, string> = {
  low: 'text-gray-400', medium: 'text-blue-400', high: 'text-amber-400', critical: 'text-red-400',
}

export const ViewCardModal: React.FC<{ cardId: string }> = ({ cardId }) => {
  const { cards, closeModal, openModal, toggleSubtask, deleteCard } = useKanbanStore((s) => ({
    cards:        s.cards,
    closeModal:   s.closeModal,
    openModal:    s.openModal,
    toggleSubtask: s.toggleSubtask,
    deleteCard:   s.deleteCard,
  }))

  const card = cards[cardId]
  if (!card) return null

  const completed = card.subtasks.filter((s) => s.completed).length
  const total     = card.subtasks.length

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <span className={`text-xs font-semibold uppercase tracking-wider ${PRIORITY_COLORS[card.priority]}`}>
            {card.priority}
          </span>
          <h2 className="mt-1 text-lg font-bold text-white">{card.title}</h2>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => openModal({ type: 'edit-card', cardId })}
            className="rounded-lg px-3 py-1.5 text-xs font-medium text-gray-400 hover:bg-white/5 hover:text-white transition-colors"
          >
            Edit
          </button>
          <button
            onClick={() => { deleteCard(cardId); closeModal() }}
            className="rounded-lg px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-500/10 transition-colors"
          >
            Delete
          </button>
        </div>
      </div>

      {card.description && (
        <p className="text-sm leading-relaxed text-gray-400">{card.description}</p>
      )}

      {total > 0 && (
        <div>
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Subtasks ({completed}/{total})
            </p>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/5">
            <div
              className="h-full rounded-full bg-accent-green transition-all"
              style={{ width: `${total > 0 ? (completed / total) * 100 : 0}%` }}
            />
          </div>
          <div className="mt-3 space-y-2">
            {card.subtasks.map((st) => (
              <button
                key={st.id}
                onClick={() => toggleSubtask(cardId, st.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors
                  ${st.completed ? 'bg-white/[0.03] text-gray-500' : 'bg-white/[0.02] text-gray-300 hover:bg-white/5'}`}
              >
                {st.completed
                  ? <CheckSquare size={14} className="text-accent-green flex-shrink-0" />
                  : <Square      size={14} className="text-gray-500 flex-shrink-0" />
                }
                <span className={st.completed ? 'line-through' : ''}>{st.title}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Add / Edit Card modal ────────────────────────────────────────────────────

interface CardFormModalProps {
  columnId?: string
  cardId?:   string
}

export const CardFormModal: React.FC<CardFormModalProps> = ({ columnId, cardId }) => {
  const { cards, addCard, updateCard, closeModal } = useKanbanStore((s) => ({
    cards:      s.cards,
    addCard:    s.addCard,
    updateCard: s.updateCard,
    closeModal: s.closeModal,
  }))

  const existing = cardId ? cards[cardId] : null

  const { register, control, handleSubmit, formState: { errors } } = useForm<CardFormValues>({
    resolver: zodResolver(cardSchema),
    defaultValues: existing
      ? { title: existing.title, description: existing.description, priority: existing.priority,
          dueDate: existing.dueDate ?? '', subtasks: existing.subtasks.map((s) => ({ title: s.title })) }
      : { title: '', description: '', priority: 'medium', dueDate: '', subtasks: [] },
  })

  const { fields, append, remove } = useFieldArray({ control, name: 'subtasks' })

  const onSubmit = (data: CardFormValues) => {
    if (existing && cardId) {
      updateCard(cardId, data)
    } else if (columnId) {
      addCard(columnId, data)
    }
    closeModal()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="mb-1.5 block text-xs font-medium text-gray-400">Title *</label>
        <input
          {...register('title')}
          className="w-full rounded-lg border border-white/10 bg-surface-3 px-3 py-2 text-sm text-white outline-none placeholder:text-gray-600 focus:border-accent-blue/60"
          placeholder="What needs to be done?"
          autoFocus
        />
        {errors.title && <p className="mt-1 text-xs text-red-400">{errors.title.message}</p>}
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-gray-400">Description</label>
        <textarea
          {...register('description')}
          rows={3}
          className="w-full rounded-lg border border-white/10 bg-surface-3 px-3 py-2 text-sm text-white outline-none placeholder:text-gray-600 focus:border-accent-blue/60 resize-none"
          placeholder="Add more context..."
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-gray-400">Priority</label>
          <select
            {...register('priority')}
            className="w-full rounded-lg border border-white/10 bg-surface-3 px-3 py-2 text-sm text-white outline-none focus:border-accent-blue/60"
          >
            {(['low', 'medium', 'high', 'critical'] as Priority[]).map((p) => (
              <option key={p} value={p} className="capitalize">{p}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-gray-400">Due date</label>
          <input
            type="date"
            {...register('dueDate')}
            className="w-full rounded-lg border border-white/10 bg-surface-3 px-3 py-2 text-sm text-white outline-none focus:border-accent-blue/60"
          />
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <label className="text-xs font-medium text-gray-400">Subtasks</label>
          <button
            type="button"
            onClick={() => append({ title: '' })}
            className="flex items-center gap-1 text-xs text-accent-blue hover:text-blue-300 transition-colors"
          >
            <Plus size={12} /> Add subtask
          </button>
        </div>
        <div className="space-y-2">
          {fields.map((field, i) => (
            <div key={field.id} className="flex items-center gap-2">
              <input
                {...register(`subtasks.${i}.title`)}
                className="flex-1 rounded-lg border border-white/10 bg-surface-3 px-3 py-1.5 text-sm text-white outline-none placeholder:text-gray-600 focus:border-accent-blue/60"
                placeholder={`Subtask ${i + 1}`}
              />
              <button
                type="button"
                onClick={() => remove(i)}
                className="rounded p-1 text-gray-600 hover:text-red-400 transition-colors"
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={closeModal}
          className="rounded-lg px-4 py-2 text-sm text-gray-400 hover:bg-white/5 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="rounded-lg bg-accent-blue px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 transition-colors"
        >
          {existing ? 'Save changes' : 'Create card'}
        </button>
      </div>
    </form>
  )
}
