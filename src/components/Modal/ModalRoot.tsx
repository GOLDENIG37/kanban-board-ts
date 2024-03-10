import React, { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { useKanbanStore } from '@/store/kanbanStore'
import { CardFormModal, ViewCardModal } from './CardModal'

export const ModalRoot: React.FC = () => {
  const { modal, closeModal } = useKanbanStore((s) => ({
    modal:      s.modal,
    closeModal: s.closeModal,
  }))

  const overlayRef = useRef<HTMLDivElement>(null)

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal()
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [closeModal])

  // Trap scroll
  useEffect(() => {
    if (modal.type !== 'closed') {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [modal.type])

  if (modal.type === 'closed') return null

  const getTitle = () => {
    switch (modal.type) {
      case 'add-card':  return 'New card'
      case 'edit-card': return 'Edit card'
      case 'view-card': return 'Card details'
      default:          return ''
    }
  }

  const getContent = () => {
    switch (modal.type) {
      case 'add-card':  return <CardFormModal columnId={modal.columnId} />
      case 'edit-card': return <CardFormModal cardId={modal.cardId} />
      case 'view-card': return <ViewCardModal cardId={modal.cardId} />
      default:          return null
    }
  }

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={getTitle()}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={closeModal}
        aria-hidden="true"
      />

      {/* Panel */}
      <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-surface shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/5 px-5 py-4">
          <h2 className="text-sm font-semibold text-white">{getTitle()}</h2>
          <button
            onClick={closeModal}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-white/5 hover:text-white transition-colors"
            aria-label="Close modal"
          >
            <X size={14} />
          </button>
        </div>
        <div className="p-5">{getContent()}</div>
      </div>
    </div>
  )
}
