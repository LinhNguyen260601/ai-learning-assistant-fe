import { Button } from 'antd'
import { ArrowLeft, ChevronLeft, ChevronRight, Star } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import type { FlashcardCard, FlashcardSet } from '@/types'
import Markdown from '@/components/Markdown'
import { cn } from '@/utils'

const DIFFICULTY_LABEL = { easy: 'Easy', medium: 'Medium', hard: 'Hard' }

interface CardSideProps {
  side: 'front' | 'back'
  isVisible: boolean
  card: FlashcardCard
  flipLabel: string
  onToggleStar: (event: React.MouseEvent) => void
  children: ReactNode
}

const CardSide = ({
  side,
  isVisible,
  card,
  flipLabel,
  onToggleStar,
  children,
}: CardSideProps) => (
  <div
    data-testid={`flashcard-${side}`}
    // The hidden side is still in the page, so keep Tab and screen readers out
    inert={!isVisible}
    className={cn(
      'absolute inset-0 flex flex-col rounded-panel border p-4 backface-hidden sm:p-6',
      side === 'front'
        ? 'border-line bg-white'
        : 'rotate-y-180 border-primary-soft bg-primary-soft',
    )}
  >
    <div className="flex shrink-0 items-center justify-between">
      <span className="text-small text-muted">
        {DIFFICULTY_LABEL[card.difficulty]}
      </span>
      <Button
        type="text"
        onClick={onToggleStar}
        aria-label={card.isStarred ? 'Unstar card' : 'Star card'}
        icon={
          <Star
            size={22}
            className={cn('text-primary', card.isStarred && 'fill-primary')}
          />
        }
      />
    </div>
    <div className="flex min-h-0 flex-1 overflow-y-auto py-2">
      <div className="m-auto max-w-xl text-center wrap-anywhere">
        {children}
      </div>
    </div>
    {/* The click passes up to the card, which flips */}
    <Button type="link" className="shrink-0 self-center">
      {flipLabel}
    </Button>
  </div>
)

interface FlashCardReviewsProps {
  isFlipped: boolean
  totalCards: number
  currentIndex: number
  currentCard: FlashcardCard
  selectedSet: FlashcardSet
  onNext: () => void
  onFlip: () => void
  onPrevious: () => void
  onBackToSets: () => void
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
  onToggleStar,
}: FlashCardReviewsProps) => {
  const cardRef = useRef<HTMLDivElement>(null)

  // The button just used may be hidden or disabled now. Focus on the card keeps
  // the keyboard working
  useEffect(() => {
    cardRef.current?.focus({ preventScroll: true })
  }, [currentIndex, isFlipped])

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const isOnButton = (event.target as HTMLElement).closest('button')

    if (event.key === ' ' && !isOnButton) {
      event.preventDefault()
      onFlip()
    }
    if (event.key === 'ArrowRight') onNext()
    if (event.key === 'ArrowLeft') onPrevious()
  }

  const sideProps = { card: currentCard, onToggleStar }

  return (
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

      <div
        ref={cardRef}
        role="group"
        tabIndex={0}
        aria-label={`Flashcard ${currentIndex + 1} of ${totalCards}`}
        onKeyDown={handleKeyDown}
        className="mt-3 rounded-panel perspective-[1200px]"
      >
        <div
          onClick={onFlip}
          className={cn(
            'relative h-[min(26rem,55dvh)] cursor-pointer transition-transform duration-500 transform-3d',
            isFlipped && 'rotate-y-180',
          )}
        >
          <CardSide
            {...sideProps}
            side="front"
            isVisible={!isFlipped}
            flipLabel="Show answer"
          >
            <p className="text-section">{currentCard.question}</p>
          </CardSide>
          <CardSide
            {...sideProps}
            side="back"
            isVisible={isFlipped}
            flipLabel="Show question"
          >
            <Markdown className="text-item font-normal">
              {currentCard.answer}
            </Markdown>
          </CardSide>
        </div>
      </div>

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
        Press Space to flip the card, and the left and right arrows to move
        between cards.
      </p>
    </section>
  )
}

export default FlashCardReviews
