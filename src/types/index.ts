// ─── Primitives ───────────────────────────────────────────────────────────────

export type ID = string

export type Priority = 'low' | 'medium' | 'high' | 'critical'

export type Label = {
  id:    ID
  name:  string
  color: string
}

// ─── Subtask ──────────────────────────────────────────────────────────────────

export interface Subtask {
  id:        ID
  title:     string
  completed: boolean
}

// ─── Card (discriminated union by status) ────────────────────────────────────

interface CardBase {
  id:          ID
  columnId:    ID
  title:       string
  description: string
  priority:    Priority
  labels:      Label[]
  subtasks:    Subtask[]
  dueDate:     string | null
  createdAt:   string
  updatedAt:   string
}

export interface ActiveCard extends CardBase {
  status: 'active'
}

export interface ArchivedCard extends CardBase {
  status:     'archived'
  archivedAt: string
}

export type Card = ActiveCard | ArchivedCard

// ─── Column ───────────────────────────────────────────────────────────────────

export interface Column {
  id:      ID
  boardId: ID
  title:   string
  color:   string
  order:   number
  cardIds: ID[]
}

// ─── Board ────────────────────────────────────────────────────────────────────

export interface Board {
  id:          ID
  title:       string
  description: string
  columnIds:   ID[]
  createdAt:   string
  updatedAt:   string
}

// ─── Store shape ──────────────────────────────────────────────────────────────

export interface KanbanState {
  boards:       Record<ID, Board>
  columns:      Record<ID, Column>
  cards:        Record<ID, Card>
  activeBoardId: ID | null
  theme:        'dark' | 'light'
}

// ─── Modal state (discriminated union) ───────────────────────────────────────

export type ModalState =
  | { type: 'closed' }
  | { type: 'add-board' }
  | { type: 'edit-board';   boardId: ID }
  | { type: 'add-card';     columnId: ID }
  | { type: 'edit-card';    cardId: ID }
  | { type: 'view-card';    cardId: ID }
  | { type: 'add-column';   boardId: ID }
  | { type: 'delete-board'; boardId: ID }
  | { type: 'delete-card';  cardId: ID }

// ─── Form schemas (used with Zod) ─────────────────────────────────────────────

export interface CardFormValues {
  title:       string
  description: string
  priority:    Priority
  dueDate:     string
  subtasks:    { title: string }[]
}

export interface BoardFormValues {
  title:       string
  description: string
  columns:     { title: string; color: string }[]
}

// ─── DnD types ────────────────────────────────────────────────────────────────

export type DragItem =
  | { type: 'card';   id: ID; columnId: ID }
  | { type: 'column'; id: ID; boardId: ID }
