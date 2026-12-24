import { Button } from 'antd'
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react'
import type { FlashcardCard, Rating } from '@/types'
import StudyCard from '@/components/StudyCard'

interface FlashCardReviewsProps {
  isFlipped: boolean
  totalCards: number
  currentIndex: number
  currentCard: FlashcardCard
  onNext: () => void
  onFlip: () => void
  onPrevious: () => void
  onBackToSets: () => void
  onRate: (rating: Rating) => void
  onToggleStar: (event: React.MouseEvent) => void
}

const FlashCardReviews = ({
  currentCard,
  totalCards,
  currentIndex,
  isFlipped,
  onFlip,
  onNext,
  onPrevious,
  onBackToSets,
  onRate,
  onToggleStar,
}: FlashCardReviewsProps) => (
  <section className="mx-auto flex max-w-3xl flex-col p-4 sm:p-8">
    <h2 className="sr-only">Study flashcards</h2>
    <Button
      type="text"
      icon={<ArrowLeft size={18} />}
      className="-ml-3 self-start"
      onClick={onBackToSets}
    >
      All sets
    </Button>

    <StudyCard
      card={currentCard}
      label={`Flashcard ${currentIndex + 1} of ${totalCards}`}
      isFlipped={isFlipped}
      onFlip={onFlip}
      onRate={onRate}
      onToggleStar={onToggleStar}
      onNext={onNext}
      onPrevious={onPrevious}
    />

    <div className="mt-6 flex items-center justify-center gap-4 sm:gap-6">
      <Button
        icon={<ChevronLeft size={18} />}
        onClick={onPrevious}
        disabled={currentIndex === 0}
      >
        Previous
      </Button>
      <span className="tabular-nums" aria-live="polite">
        {currentIndex + 1} of {totalCards}
      </span>
      <Button
        icon={<ChevronRight size={18} />}
        iconPlacement="end"
        onClick={onNext}
        disabled={currentIndex >= totalCards - 1}
      >
        Next
      </Button>
    </div>
    <p className="mt-4 text-center text-small text-muted pointer-coarse:hidden">
      Press Space to flip the card, 1 to 4 to rate it, and the left and right
      arrows to move between cards.
    </p>
  </section>
)

export default FlashCardReviews
