import { Button, Progress } from 'antd'
import { LinkButton, SkeletonBlock, StateMessage } from '@/components'
import StudyCard from '@/components/StudyCard'
import { useReviewController } from '@/pages/review/controllers'
import { getFinishedMessage } from '@/pages/review/core'

const Review = () => {
  const {
    isPending,
    isError,
    refetch,
    isSaving,
    isFlipped,
    currentCard,
    position,
    queueLength,
    remaining,
    handleFlip,
    handleRate,
    handleNextSession,
  } = useReviewController()

  const dashboardLink = (
    <LinkButton color="primary" variant="solid" to="/dashboard">
      Back to dashboard
    </LinkButton>
  )

  return (
    <main className="mx-auto max-w-3xl p-4 sm:p-8">
      <h1 className="text-page-title">Review</h1>

      {isPending && (
        <div className="mt-10" aria-busy="true">
          <SkeletonBlock className="h-[min(26rem,55dvh)]" />
        </div>
      )}

      {isError && (
        <StateMessage
          title="Your cards did not load"
          description="Check your connection, then try again."
          action={<Button onClick={() => refetch()}>Try again</Button>}
        />
      )}

      {currentCard && (
        <>
          <div className="mt-4 flex justify-between gap-4 text-small">
            <span className="font-semibold tabular-nums" aria-live="polite">
              Card {position + 1} of {queueLength}
            </span>
            <span className="truncate text-muted">
              {currentCard.documentTitle}
            </span>
          </div>
          <Progress
            percent={(position / queueLength) * 100}
            showInfo={false}
            aria-label="Review progress"
          />
          <StudyCard
            card={currentCard}
            label={`Card ${position + 1} of ${queueLength}`}
            isFlipped={isFlipped}
            onFlip={handleFlip}
            onRate={handleRate}
          />
          <p className="mt-4 text-center text-small text-muted pointer-coarse:hidden">
            Press Space to flip the card, and 1 to 4 to rate it.
          </p>
        </>
      )}

      {!isPending && !isError && !currentCard && queueLength === 0 && (
        <StateMessage
          robot
          title="Nothing to review today"
          description="Cards you rate come back here just before you would forget them."
          action={dashboardLink}
        />
      )}

      {!currentCard && queueLength > 0 && (
        <StateMessage
          robot
          {...getFinishedMessage(remaining)}
          action={
            remaining > 0 ? (
              <Button
                type="primary"
                onClick={handleNextSession}
                loading={isSaving}
              >
                Keep going
              </Button>
            ) : (
              dashboardLink
            )
          }
        />
      )}
    </main>
  )
}

export default Review
