import { Button, Modal } from 'antd'
import { ArrowLeft, Pencil, Plus, Trash2 } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { FlashcardCard, FlashcardSet } from '@/types'
import { StateMessage } from '@/components'
import Markdown from '@/components/Markdown'
import { DIFFICULTY_LABEL } from '@/constants'
import FlashcardFormModal from '@/pages/document/components/FlashcardFormModal'
import { useEditFlashcardsController } from '@/pages/document/controllers'
import { formatCount } from '@/utils'

interface EditableCardProps {
  card: FlashcardCard
  position: number
  onEdit: (card: FlashcardCard) => void
  onDelete: (card: FlashcardCard) => void
}

const EditableCard = ({
  card,
  position,
  onEdit,
  onDelete,
}: EditableCardProps) => (
  <li className="flex items-start gap-3 rounded-control border border-line bg-white p-4 sm:p-5">
    <div className="min-w-0 flex-1 wrap-anywhere">
      <h3 className="text-item">{card.question}</h3>
      <Markdown className="mt-1 line-clamp-3">{card.answer}</Markdown>
      <p className="mt-2 text-small text-muted">
        {DIFFICULTY_LABEL[card.difficulty]}
      </p>
    </div>
    <div className="-mt-1.5 -mr-2 flex shrink-0">
      <Button
        type="text"
        icon={<Pencil size={18} />}
        aria-label={`Edit card ${position}`}
        onClick={() => onEdit(card)}
      />
      <Button
        type="text"
        danger
        icon={<Trash2 size={18} />}
        aria-label={`Delete card ${position}`}
        onClick={() => onDelete(card)}
      />
    </div>
  </li>
)

interface EditFlashcardsProps {
  flashcardSet: FlashcardSet
  onBack: () => void
}

/** All cards of one set, to add, edit and delete them */
const EditFlashcards = ({ flashcardSet, onBack }: EditFlashcardsProps) => {
  const {
    isFormOpen,
    editingCard,
    isSaving,
    openAdd,
    openEdit,
    closeForm,
    handleSave,
    deletingCard,
    isDeleteOpen,
    isDeleting,
    handleDeleteClick,
    handleDeleteConfirm,
    handleDeleteCancel,
  } = useEditFlashcardsController(flashcardSet._id)
  const sectionRef = useRef<HTMLElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const { cards } = flashcardSet

  // The dialog gives the focus back to the button that opened it. When that
  // button is gone, for example with its card, the focus would be lost
  const keepFocus = () => {
    if (!sectionRef.current?.contains(document.activeElement))
      headingRef.current?.focus()
  }

  // The card can also leave the list after the dialog has closed
  useEffect(() => {
    if (document.activeElement === document.body) headingRef.current?.focus()
  }, [cards.length])

  const addButton = (
    <Button type="primary" icon={<Plus size={18} />} onClick={openAdd}>
      Add card
    </Button>
  )

  return (
    <section ref={sectionRef} className="mx-auto max-w-3xl p-4 sm:p-8">
      <Button
        type="text"
        icon={<ArrowLeft size={18} />}
        className="-ml-3"
        onClick={onBack}
      >
        All sets
      </Button>
      <header className="mt-3 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 ref={headingRef} tabIndex={-1} className="text-section">
            Edit cards
          </h2>
          <p className="text-small text-muted">
            {formatCount(cards.length, 'card')}
          </p>
        </div>
        {cards.length > 0 && addButton}
      </header>

      {cards.length === 0 ? (
        <StateMessage
          title="No cards in this set"
          description="Add a card to keep using this set."
          action={addButton}
        />
      ) : (
        <ul className="mt-6 grid gap-3">
          {cards.map((card, index) => (
            <EditableCard
              key={card._id}
              card={card}
              position={index + 1}
              onEdit={openEdit}
              onDelete={handleDeleteClick}
            />
          ))}
        </ul>
      )}

      <FlashcardFormModal
        open={isFormOpen}
        card={editingCard}
        isSaving={isSaving}
        onSave={handleSave}
        onCancel={closeForm}
        afterClose={keepFocus}
      />
      <Modal
        centered
        title="Delete card"
        open={isDeleteOpen}
        onOk={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        afterClose={keepFocus}
        confirmLoading={isDeleting}
        cancelButtonProps={{ disabled: isDeleting }}
        okText="Delete"
        okButtonProps={{ danger: true }}
      >
        <p className="wrap-anywhere">
          Delete “{deletingCard?.question}” and its review history? You cannot
          undo this.
        </p>
      </Modal>
    </section>
  )
}

export default EditFlashcards
