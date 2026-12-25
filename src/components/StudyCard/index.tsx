import { Button } from 'antd'
import { Star } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import type { FlashcardCard, Rating } from '@/types'
import Markdown from '@/components/Markdown'
import { DIFFICULTY_LABEL } from '@/constants'
import { cn } from '@/utils'

const RATINGS: Array<{ value: Rating; label: string }> = [
  { value: 'again', label: 'Forgot' },
  { value: 'hard', label: 'Hard' },
  { value: 'good', label: 'Good' },
  { value: 'easy', label: 'Easy' },
]

interface CardSideProps {
  side: 'front' | 'back'
  isVisible: boolean
  card: FlashcardCard
  flipLabel: string
  onToggleStar?: (event: React.MouseEvent) => void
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
      {onToggleStar && (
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
      )}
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

interface StudyCardProps {
  card: FlashcardCard
  /** Says which card this is, for screen readers */
  label: string
  isFlipped: boolean
  onFlip: () => void
  onRate: (rating: Rating) => void
  onToggleStar?: (event: React.MouseEvent) => void
  onNext?: () => void
  onPrevious?: () => void
}

/**
 * A flashcard that flips, and asks how well it was remembered once it has. Import
 * it directly, not from `@/components`, so pages without it stay small
 */
const StudyCard = ({
  card,
  label,
  isFlipped,
  onFlip,
  onRate,
  onToggleStar,
  onNext,
  onPrevious,
}: StudyCardProps) => {
  const cardRef = useRef<HTMLDivElement>(null)

  // The button just used may be hidden or disabled now. Focus on the card keeps
  // the keyboard working
  useEffect(() => {
    // The card can change behind an open dialog, which keeps the focus
    if (document.activeElement?.closest('[role="dialog"]')) return
    cardRef.current?.focus({ preventScroll: true })
  }, [card._id, isFlipped])

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const isOnButton = (event.target as HTMLElement).closest('button')

    if (event.key === ' ' && !isOnButton) {
      event.preventDefault()
      onFlip()
    }
    if (event.key === 'ArrowRight') onNext?.()
    if (event.key === 'ArrowLeft') onPrevious?.()

    const rating = RATINGS.find((_, index) => event.key === `${index + 1}`)
    if (isFlipped && rating && !event.repeat) onRate(rating.value)
  }

  const sideProps = { card, onToggleStar }

  return (
    <>
      <div
        ref={cardRef}
        role="group"
        tabIndex={0}
        aria-label={label}
        onKeyDown={handleKeyDown}
        className="mt-3 rounded-panel perspective-[1200px]"
      >
        <div
          // A new card starts on its front, without turning back past the answer
          key={card._id}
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
            <p className="text-section">{card.question}</p>
          </CardSide>
          <CardSide
            {...sideProps}
            side="back"
            isVisible={isFlipped}
            flipLabel="Show question"
          >
            <Markdown className="text-item font-normal">{card.answer}</Markdown>
          </CardSide>
        </div>
      </div>

      {/* Keeps its height while hidden, so nothing jumps when the card flips */}
      <div
        role="group"
        aria-label="How well did you remember it?"
        className={cn('mt-6', !isFlipped && 'invisible')}
      >
        <p className="text-center text-small text-muted">
          How well did you remember it?
        </p>
        <div className="mt-2 grid grid-cols-4 gap-2 sm:gap-3">
          {RATINGS.map(({ value, label: ratingLabel }) => (
            <Button key={value} onClick={() => onRate(value)}>
              {ratingLabel}
            </Button>
          ))}
        </div>
      </div>
    </>
  )
}

export default StudyCard
