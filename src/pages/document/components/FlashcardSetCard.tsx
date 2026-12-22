import { Button, Modal } from 'antd'
import type { FlashcardSet } from '@/types'
import { MoreMenu } from '@/components'
import { useFlashcardSetCardController } from '@/pages/document/controllers'
import FlashcardSetSummary from '@/pages/flashcards/components/FlashcardSetSummary'

interface FlashcardSetCardProps {
  flashcardSet: FlashcardSet
  onCardClick: (setId: string) => () => void
}

const FlashcardSetCard = ({
  flashcardSet,
  onCardClick,
}: FlashcardSetCardProps) => {
  const {
    isDeleting,
    isDeleteModalOpen,
    handleDeleteClick,
    handleDeleteConfirm,
    handleDeleteCancel,
  } = useFlashcardSetCardController(flashcardSet._id)

  const cardCount = flashcardSet.cards.length

  return (
    <li className="rounded-control border border-line bg-white p-5">
      <FlashcardSetSummary
        flashcardSet={flashcardSet}
        heading="h3"
        menu={
          <div className="-mt-1.5 -mr-2.5">
            <MoreMenu
              label={`More options for the set of ${cardCount} flashcards`}
              onDelete={handleDeleteClick}
            />
          </div>
        }
      />
      <Button
        color="primary"
        variant="outlined"
        className="mt-4"
        onClick={onCardClick(flashcardSet._id)}
        disabled={cardCount === 0}
      >
        Study
      </Button>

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
        <p>Delete this set of {cardCount} flashcards? You cannot undo this.</p>
      </Modal>
    </li>
  )
}

export default FlashcardSetCard
