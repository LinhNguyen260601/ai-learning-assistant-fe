import { Button } from 'antd'
import { Plus } from 'lucide-react'
import { StateMessage } from '@/components'
import EditFlashcards from '@/pages/document/components/EditFlashcards'
import FlashCardLoading from '@/pages/document/components/FlashCardLoading'
import FlashCardReviews from '@/pages/document/components/FlashCardReviews'
import FlashcardSetCard from '@/pages/document/components/FlashcardSetCard'
import useFlashCardController from '@/pages/document/controllers/useFlashCardController'

const FlashCard = () => {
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
  } = useFlashCardController()

  if (editingSet)
    return <EditFlashcards flashcardSet={editingSet} onBack={handleEditDone} />

  if (selectedSetId && selectedSet && currentCard) {
    return (
      <FlashCardReviews
        isFlipped={isFlipped}
        totalCards={totalCards}
        currentIndex={currentIndex}
        currentCard={currentCard}
        onRate={handleRate}
        onNext={handleNext}
        onFlip={handleFlip}
        onPrevious={handlePrevious}
        onToggleStar={handleToggleStar}
        onBackToSets={handleBackToSets}
      />
    )
  }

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

export default FlashCard
