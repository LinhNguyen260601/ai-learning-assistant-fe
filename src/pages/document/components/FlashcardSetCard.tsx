import { Button, Modal } from 'antd'
import type { FlashcardSet } from '@/types'
import { MoreMenu } from '@/components'
import { useFlashcardSetCardController } from '@/pages/document/controllers'
import FlashcardSetSummary from '@/pages/flashcards/components/FlashcardSetSummary'
import { formatCount } from '@/utils'

interface FlashcardSetCardProps {
  flashcardSet: FlashcardSet
  onCardClick: (setId: string) => () => void
  onEditClick: (setId: string) => () => void
}

const FlashcardSetCard = ({
  flashcardSet,
  onCardClick,
  onEditClick,
}: FlashcardSetCardProps) => {
  const {
    isDeleting,
    isDeleteModalOpen,
    handleDeleteClick,
    handleDeleteConfirm,
    handleDeleteCancel,
  } = useFlashcardSetCardController(flashcardSet._id)

  const cardCount = flashcardSet.cards.length
  const cardCountLabel = formatCount(cardCount, 'flashcard')

  return (
    <li className="rounded-control border border-line bg-white p-5">
      <FlashcardSetSummary
        flashcardSet={flashcardSet}
        heading="h3"
        menu={
          <div className="-mt-1.5 -mr-2.5">
            <MoreMenu
              label={`More options for the set of ${cardCountLabel}`}
              onDelete={handleDeleteClick}
            />
          </div>
        }
      />
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Button
          color="primary"
          variant="outlined"
          onClick={onCardClick(flashcardSet._id)}
          disabled={cardCount === 0}
        >
          Study
        </Button>
        <Button onClick={onEditClick(flashcardSet._id)}>Edit cards</Button>
      </div>

      <Modal
        centered
        title="Delete flashcards"
        open={isDeleteModalOpen}
        onOk={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        confirmLoading={isDeleting}
        okText="Delete"
        okButtonProps={{ danger: true }}
      >
        <p>Delete this set of {cardCountLabel}? You cannot undo this.</p>
      </Modal>
    </li>
  )
}

export default FlashcardSetCard
