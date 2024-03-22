# Kanban Board

A drag-and-drop task manager built with React 18, TypeScript, dnd-kit, Zustand, React Hook Form, and Zod. Full keyboard navigation, persistent state via localStorage, and zero external dependencies beyond the listed packages.

I built this after spending time with every major task management tool on the market and noticing that the drag-and-drop implementations almost always feel slightly wrong — lag on drop, cards that jump rather than slide, keyboard users completely left out. This was an attempt to get all of that right from the start rather than as an afterthought.

---

## Features

**Drag and drop** — Cards drag between columns and reorder within columns using dnd-kit's sortable kit. Pointer and keyboard sensors are both configured, so it works with a mouse, trackpad, or keyboard. The DragOverlay renders a slightly scaled copy of the card while dragging so the visual feedback is clean.

**Keyboard navigation** — Tab moves between cards, Enter/Space opens a card, Escape closes modals. Every interactive element has a proper `aria-label`. Screen reader users can navigate the full board.

**Persistent state** — Zustand's `persist` middleware keeps the full board state in localStorage. Refresh the page, it's all still there. No backend required.

**Card forms** — React Hook Form with Zod validation. Required field errors show inline. Subtasks can be added and removed dynamically during card creation. The same form handles both create and edit without duplication.

**Subtask progress** — Each card tracks subtasks with a progress bar in the view modal. Clicking a subtask toggles its completion state.

**Priority system** — Four levels (low, medium, high, critical) with colour-coded badges on every card. Critical cards get an alert icon as an additional visual cue.

**Dark/light mode** — Toggle in the header. Preference is persisted with the rest of the state.

---

## Technical notes

**Discriminated union for cards** — `Card` is `ActiveCard | ArchivedCard`, not a flat object with optional fields. When you check `card.status`, TypeScript narrows the type and `archivedAt` is only accessible on `ArchivedCard`. This is the right pattern for modelling state transitions and it shows up clearly in the type definitions.

**Discriminated union for modals** — `ModalState` is a union of named variants (`add-card`, `edit-card`, `view-card`, etc.). The `ModalRoot` component switches on `modal.type` and TypeScript ensures every branch gets the correct data — `view-card` always has `cardId`, `add-card` always has `columnId`, `closed` has neither.

**Generic store actions** — `moveCard` handles both same-column reordering and cross-column moves in one function. The logic removes from source, inserts at the target position, and updates the card's `columnId` atomically.

**Zod schema** — `cardSchema` validates the form before submission. Title has min/max constraints, priority is an enum, subtasks must each have a non-empty title. `zodResolver` connects this to React Hook Form's validation pipeline.

**nanoid without a dependency** — `src/store/nanoid.ts` is a 6-line implementation using `crypto.getRandomValues`. No npm package needed for generating IDs.

---

## Structure

```
src/
├── components/
│   ├── Board/          # Board-level layout (not yet extracted)
│   ├── Card/           # KanbanCard — sortable, accessible
│   ├── Column/         # KanbanColumn — droppable
│   └── Modal/          # ModalRoot, CardModal (view + form)
├── store/
│   ├── kanbanStore.ts  # Zustand store with persist middleware
│   └── nanoid.ts       # Tiny ID generator
├── types/
│   └── index.ts        # All interfaces, discriminated unions, form types
├── App.tsx             # DndContext, board layout, drag event handlers
└── main.tsx
```

---

## Running it

```bash
npm install
npm run dev
```

No environment variables, no backend, no configuration. Opens on `localhost:5173`.

---

## Stack

React 18 · TypeScript 5 · Vite · dnd-kit · Zustand · React Hook Form · Zod · Tailwind CSS · lucide-react · date-fns

---

## What's missing (intentionally)

This is a portfolio project, not a product. A few things I left out deliberately:

- **Multiple boards** — the store supports it (boards is a Record<ID, Board>) but the sidebar to switch between them isn't wired up
- **Drag-to-reorder columns** — dnd-kit supports this, just not implemented yet
- **Backend sync** — Zustand's persist middleware makes this easy to add; replace `localStorage` with a custom storage adapter that calls an API

---

*First project in the frontend arc: [analytics-dashboard](https://github.com/GOLDENIG37/analytics-dashboard) — React, TypeScript, Recharts, Zustand.*
