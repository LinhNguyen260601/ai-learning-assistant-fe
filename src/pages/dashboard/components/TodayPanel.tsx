import { LinkButton } from '@/components'

interface TodayPanelProps {
  dueCount: number
  streak: number
}

/** What to review today, and how many days in a row the student has studied */
const TodayPanel = ({ dueCount, streak }: TodayPanelProps) => (
  <section className="flex flex-wrap items-center justify-between gap-4 rounded-control border border-line bg-white p-5 sm:px-6">
    <div>
      <h2 className="text-item">
        {dueCount > 0
          ? `${dueCount} ${dueCount === 1 ? 'card' : 'cards'} to review today`
          : 'No cards left to review today'}
      </h2>
      <p className="text-small text-muted">
        {streak > 0
          ? `${streak} ${streak === 1 ? 'day' : 'days'} of study in a row`
          : 'Review a card or take a quiz to start a streak'}
      </p>
    </div>
    {dueCount > 0 && (
      <LinkButton color="primary" variant="outlined" to="/review">
        Start review
      </LinkButton>
    )}
  </section>
)

export default TodayPanel
