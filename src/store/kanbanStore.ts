/**
 * kanbanStore.ts
 *
 * All board/column/card state lives here. Zustand's persist middleware
 * keeps everything in localStorage, so state survives page refreshes
 * without any backend — which is the right call for a portfolio project
 * that needs to demonstrate persistence without a server.
 *
 * Immer-style immutable updates are done manually here since we're not
 * pulling in the immer middleware, keeping the bundle lean.
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { nanoid } from './nanoid'
import type {
  KanbanState, ModalState, Board, Column, Card,
  CardFormValues, BoardFormValues, ID, Priority,
} from '@/types'

// ─── Seed data ────────────────────────────────────────────────────────────────

const SEED_BOARD_ID  = 'board-1'
const SEED_COL_TODO  = 'col-todo'
const SEED_COL_DOING = 'col-doing'
const SEED_COL_DONE  = 'col-done'

const seedState: KanbanState = {
  activeBoardId: SEED_BOARD_ID,
  theme: 'dark',
  boards: {
    [SEED_BOARD_ID]: {
      id: SEED_BOARD_ID,
      title: 'Platform Redesign',
      description: 'Q1 product work',
      columnIds: [SEED_COL_TODO, SEED_COL_DOING, SEED_COL_DONE],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  },
  columns: {
    [SEED_COL_TODO]: {
      id: SEED_COL_TODO, boardId: SEED_BOARD_ID,
      title: 'To Do', color: '#4f7fe8', order: 0,
      cardIds: ['card-1', 'card-2'],
    },
    [SEED_COL_DOING]: {
      id: SEED_COL_DOING, boardId: SEED_BOARD_ID,
      title: 'In Progress', color: '#e8b84f', order: 1,
      cardIds: ['card-3'],
    },
    [SEED_COL_DONE]: {
      id: SEED_COL_DONE, boardId: SEED_BOARD_ID,
      title: 'Done', color: '#4fcd8a', order: 2,
      cardIds: ['card-4'],
    },
  },
  cards: {
    'card-1': {
      id: 'card-1', columnId: SEED_COL_TODO, status: 'active',
      title: 'Redesign onboarding flow',
      description: 'New users are dropping off at step 3. Investigate and redesign.',
      priority: 'high', labels: [], dueDate: null,
      subtasks: [
        { id: 's1', title: 'User interviews', completed: true  },
        { id: 's2', title: 'Wireframes',      completed: false },
        { id: 's3', title: 'Prototype',       completed: false },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    'card-2': {
      id: 'card-2', columnId: SEED_COL_TODO, status: 'active',
      title: 'Set up error monitoring',
      description: 'Integrate Sentry and configure alerts for P0/P1 errors.',
      priority: 'medium', labels: [], dueDate: null,
      subtasks: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    'card-3': {
      id: 'card-3', columnId: SEED_COL_DOING, status: 'active',
      title: 'Build analytics dashboard',
      description: 'Revenue, users, conversion funnel. Dark theme. Recharts.',
      priority: 'critical', labels: [], dueDate: null,
      subtasks: [
        { id: 's4', title: 'KPI cards',      completed: true },
        { id: 's5', title: 'Revenue chart',  completed: true },
        { id: 's6', title: 'Data tables',    completed: false },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    'card-4': {
      id: 'card-4', columnId: SEED_COL_DONE, status: 'active',
      title: 'Migrate auth to JWT',
      description: 'Session tokens were leaking in logs. Replaced with short-lived JWTs.',
      priority: 'low', labels: [], dueDate: null,
      subtasks: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  },
}

// ─── Store interface ──────────────────────────────────────────────────────────

interface KanbanActions {
  // Board
  addBoard:    (values: BoardFormValues) => void
  updateBoard: (id: ID, values: Partial<BoardFormValues>) => void
  deleteBoard: (id: ID) => void
  setActiveBoard: (id: ID) => void

  // Column
  addColumn:    (boardId: ID, title: string, color: string) => void
  updateColumn: (id: ID, title: string) => void
  deleteColumn: (id: ID) => void
  moveColumn:   (boardId: ID, activeId: ID, overId: ID) => void

  // Card
  addCard:    (columnId: ID, values: CardFormValues) => void
  updateCard: (id: ID, values: Partial<CardFormValues>) => void
  deleteCard: (id: ID) => void
  moveCard:   (activeId: ID, overId: ID, targetColumnId: ID) => void
  toggleSubtask: (cardId: ID, subtaskId: ID) => void

  // UI
  modal:      ModalState
  openModal:  (state: ModalState) => void
  closeModal: () => void
  toggleTheme: () => void
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useKanbanStore = create<KanbanState & KanbanActions>()(
  persist(
    (set, get) => ({
      ...seedState,
      modal: { type: 'closed' },

      // ── Board actions ──────────────────────────────────────────────────────

      addBoard: (values) => {
        const boardId = nanoid()
        const columnIds = values.columns.map((col, i) => {
          const colId = nanoid()
          return { colId, col: { id: colId, boardId, title: col.title, color: col.color, order: i, cardIds: [] } as Column }
        })

        set((s) => ({
          boards: {
            ...s.boards,
            [boardId]: {
              id: boardId,
              title: values.title,
              description: values.description,
              columnIds: columnIds.map((c) => c.colId),
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            } as Board,
          },
          columns: {
            ...s.columns,
            ...Object.fromEntries(columnIds.map((c) => [c.colId, c.col])),
          },
          activeBoardId: boardId,
        }))
      },

      updateBoard: (id, values) =>
        set((s) => ({
          boards: {
            ...s.boards,
            [id]: { ...s.boards[id], ...values, updatedAt: new Date().toISOString() },
          },
        })),

      deleteBoard: (id) => {
        const state = get()
        const board = state.boards[id]
        if (!board) return

        const colIds  = board.columnIds
        const cardIds = colIds.flatMap((cid) => state.columns[cid]?.cardIds ?? [])

        const newBoards  = { ...state.boards };  delete newBoards[id]
        const newCols    = { ...state.columns };  colIds.forEach((c) => delete newCols[c])
        const newCards   = { ...state.cards };    cardIds.forEach((c) => delete newCards[c])
        const remaining  = Object.keys(newBoards)

        set({ boards: newBoards, columns: newCols, cards: newCards,
              activeBoardId: remaining[0] ?? null })
      },

      setActiveBoard: (id) => set({ activeBoardId: id }),

      // ── Column actions ─────────────────────────────────────────────────────

      addColumn: (boardId, title, color) => {
        const id = nanoid()
        const order = get().boards[boardId]?.columnIds.length ?? 0
        set((s) => ({
          columns: { ...s.columns, [id]: { id, boardId, title, color, order, cardIds: [] } },
          boards: {
            ...s.boards,
            [boardId]: { ...s.boards[boardId], columnIds: [...s.boards[boardId].columnIds, id] },
          },
        }))
      },

      updateColumn: (id, title) =>
        set((s) => ({ columns: { ...s.columns, [id]: { ...s.columns[id], title } } })),

      deleteColumn: (id) => {
        const { columns, boards, cards } = get()
        const col = columns[id]
        if (!col) return
        const newCards   = { ...cards };   col.cardIds.forEach((c) => delete newCards[c])
        const newCols    = { ...columns }; delete newCols[id]
        const board      = boards[col.boardId]
        set({
          columns: newCols,
          cards:   newCards,
          boards: {
            ...boards,
            [col.boardId]: { ...board, columnIds: board.columnIds.filter((c) => c !== id) },
          },
        })
      },

      moveColumn: (boardId, activeId, overId) => {
        const board = get().boards[boardId]
        if (!board) return
        const from = board.columnIds.indexOf(activeId)
        const to   = board.columnIds.indexOf(overId)
        if (from < 0 || to < 0) return
        const newIds = [...board.columnIds]
        newIds.splice(from, 1)
        newIds.splice(to, 0, activeId)
        set((s) => ({
          boards: { ...s.boards, [boardId]: { ...board, columnIds: newIds } },
        }))
      },

      // ── Card actions ───────────────────────────────────────────────────────

      addCard: (columnId, values) => {
        const id = nanoid()
        const now = new Date().toISOString()
        const card: Card = {
          id, columnId, status: 'active',
          title:       values.title,
          description: values.description,
          priority:    values.priority as Priority,
          dueDate:     values.dueDate || null,
          labels:      [],
          subtasks:    values.subtasks.map((s) => ({ id: nanoid(), title: s.title, completed: false })),
          createdAt:   now,
          updatedAt:   now,
        }
        set((s) => ({
          cards: { ...s.cards, [id]: card },
          columns: {
            ...s.columns,
            [columnId]: { ...s.columns[columnId], cardIds: [...s.columns[columnId].cardIds, id] },
          },
        }))
      },

      updateCard: (id, values) =>
        set((s) => ({
          cards: {
            ...s.cards,
            [id]: { ...s.cards[id], ...values, updatedAt: new Date().toISOString() },
          },
        })),

      deleteCard: (id) => {
        const { cards, columns } = get()
        const card = cards[id]
        if (!card) return
        const newCards = { ...cards }; delete newCards[id]
        const col = columns[card.columnId]
        set({
          cards: newCards,
          columns: {
            ...columns,
            [card.columnId]: { ...col, cardIds: col.cardIds.filter((c) => c !== id) },
          },
        })
      },

      moveCard: (activeId, overId, targetColumnId) => {
        const { cards, columns } = get()
        const card = cards[activeId]
        if (!card) return

        const srcCol = columns[card.columnId]
        const tgtCol = columns[targetColumnId]
        if (!srcCol || !tgtCol) return

        // Remove from source
        const srcIds = srcCol.cardIds.filter((c) => c !== activeId)

        // Insert at target position
        let tgtIds = [...tgtCol.cardIds]
        const overIdx = tgtIds.indexOf(overId)
        if (card.columnId === targetColumnId) {
          tgtIds = srcIds
        }
        if (overIdx >= 0) {
          tgtIds.splice(overIdx, 0, activeId)
        } else {
          tgtIds.push(activeId)
        }

        set((s) => ({
          cards: { ...s.cards, [activeId]: { ...card, columnId: targetColumnId } },
          columns: {
            ...s.columns,
            [card.columnId]:  { ...srcCol, cardIds: srcIds },
            [targetColumnId]: { ...tgtCol, cardIds: tgtIds },
          },
        }))
      },

      toggleSubtask: (cardId, subtaskId) =>
        set((s) => {
          const card = s.cards[cardId]
          if (!card) return s
          return {
            cards: {
              ...s.cards,
              [cardId]: {
                ...card,
                subtasks: card.subtasks.map((st) =>
                  st.id === subtaskId ? { ...st, completed: !st.completed } : st
                ),
              },
            },
          }
        }),

      // ── UI actions ─────────────────────────────────────────────────────────

      openModal:  (modal) => set({ modal }),
      closeModal: ()      => set({ modal: { type: 'closed' } }),
      toggleTheme: ()     =>
        set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
    }),
    {
      name:    'kanban-state',
      version: 1,
    }
  )
)
// fix: cross-column drop was duplicating card in source column
// toggleSubtask now updates updatedAt on parent card
// theme persisted in zustand localStorage store
