import { Button } from 'antd'
import { Plus } from 'lucide-react'
import type { FlashcardCard } from '@/types'
import { StateMessage } from '@/components'
import EditFlashcards from '@/pages/document/components/EditFlashcards'
import FlashCardLoading from '@/pages/document/components/FlashCardLoading'
import FlashCardReviews from '@/pages/document/components/FlashCardReviews'
import FlashcardFormModal from '@/pages/document/components/FlashcardFormModal'
import FlashcardSetCard from '@/pages/document/components/FlashcardSetCard'
import useFlashCardController from '@/pages/document/controllers/useFlashCardController'
import useFlashcardEditor from '@/pages/document/controllers/useFlashcardEditor'

interface FlashcardTabProps {
  controller: ReturnType<typeof useFlashCardController>
  onEditCard: (card: FlashcardCard) => void
}

const FlashcardTab = ({ controller, onEditCard }: FlashcardTabProps) => {
  const {
    isFlipped,
    selectedSetId,
    currentIndex,
    currentCard,
    totalCards,
    selectedSet,
    editingSet,
    flashcardSets,
    handleNext,
    handlePrevious,
    handleToggleStar,
    handleBackToSets,
    handleCardClick,
    handleEditClick,
    handleEditDone,
    handleFlip,
    handleRate,
    isLoading,
    isError,
    refetch,
    handleGenerateFlashcards,
    isGeneratingFlashcards,
  } = controller

  if (editingSet)
    return <EditFlashcards flashcardSet={editingSet} onBack={handleEditDone} />

  if (selectedSetId && selectedSet && currentCard)
    return (
      <FlashCardReviews
        isFlipped={isFlipped}
        totalCards={totalCards}
        currentIndex={currentIndex}
        currentCard={currentCard}
        onRate={handleRate}
        onEdit={() => onEditCard(currentCard)}
        onNext={handleNext}
        onFlip={handleFlip}
        onPrevious={handlePrevious}
        onToggleStar={handleToggleStar}
        onBackToSets={handleBackToSets}
      />
    )

  if (isLoading) return <FlashCardLoading />

  const generateButton = (
    <Button
      type="primary"
      icon={<Plus size={18} />}
      onClick={handleGenerateFlashcards}
      loading={isGeneratingFlashcards}
    >
      Generate flashcards
    </Button>
  )

  return (
    <section className="mx-auto max-w-6xl p-4 sm:p-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-section">Flashcards</h2>
        {flashcardSets.length > 0 && generateButton}
      </header>

      {isError && (
        <StateMessage
          title="Your flashcards did not load"
          description="Check your connection, then try again."
          action={<Button onClick={() => refetch()}>Try again</Button>}
        />
      )}

      {!isError && flashcardSets.length === 0 && (
        <StateMessage
          robot
          title="No flashcards for this document yet"
          description="Generate a set, then study it one card at a time."
          action={generateButton}
        />
      )}

      {flashcardSets.length > 0 && (
        <ul className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {flashcardSets.map((flashcardSet) => (
            <FlashcardSetCard
              key={flashcardSet._id}
              flashcardSet={flashcardSet}
              onCardClick={handleCardClick}
              onEditClick={handleEditClick}
            />
          ))}
        </ul>
      )}
    </section>
  )
}

const FlashCard = () => {
  const controller = useFlashCardController()
  const editor = useFlashcardEditor(controller.selectedSetId ?? '')

  return (
    <>
      <FlashcardTab controller={controller} onEditCard={editor.openEdit} />
      {/* Stays when the studied card is deleted elsewhere, to keep the text */}
      <FlashcardFormModal
        open={editor.isFormOpen}
        card={editor.editingCard}
        isSaving={editor.isSaving}
        onSave={editor.handleSave}
        onCancel={editor.closeForm}
      />
    </>
  )
}

export default FlashCard
