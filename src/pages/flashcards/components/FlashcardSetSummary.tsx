import { Progress } from 'antd'
import { BookOpen } from 'lucide-react'
import type { ReactNode } from 'react'
import type { FlashcardSet } from '@/types'
import { getReviewCountAndPercentage } from '@/pages/flashcards/core'
import { formatDate } from '@/utils/format'

interface FlashcardSetSummaryProps {
  flashcardSet: FlashcardSet
  heading: 'h2' | 'h3'
  /** Shown in the top right corner */
  menu?: ReactNode
}

/** What a set contains and how much of it was reviewed */
const FlashcardSetSummary = ({
  flashcardSet,
  heading: Heading,
  menu,
}: FlashcardSetSummaryProps) => {
  const { cards, createdAt } = flashcardSet
  const { reviewedCount, progressPercentage } = getReviewCountAndPercentage(
    cards.length,
    cards,
  )
  const createdDate = formatDate(new Date(createdAt), 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  return (
    <>
      <div className="flex items-start gap-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary">
          <BookOpen size={22} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <Heading className="text-item">
            {cards.length} {cards.length === 1 ? 'flashcard' : 'flashcards'}
          </Heading>
          <p className="text-small text-muted">Created {createdDate}</p>
        </div>
        {menu}
      </div>
      <div className="mt-5">
        <p className="text-small">
          {reviewedCount} of {cards.length} reviewed
        </p>
        <Progress
          percent={progressPercentage}
          showInfo={false}
          size="small"
          aria-label="Cards reviewed"
        />
      </div>
    </>
  )
}

export default FlashcardSetSummary
