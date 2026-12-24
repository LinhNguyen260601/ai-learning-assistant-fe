import { useQuery } from '@tanstack/react-query'
import { Button } from 'antd'
import { LinkButton, StateMessage } from '@/components'
import { QUERY_KEY } from '@/constants'
import {
  FlashcardSetCard,
  FlashcardsLoading,
} from '@/pages/flashcards/components'
import { flashcardsService } from '@/services'

const Flashcards = () => {
  const { data, isPending, refetch } = useQuery({
    queryKey: [QUERY_KEY.FLASHCARD_SETS],
    queryFn: () => flashcardsService.getFlashcardSets(),
  })

  if (isPending) return <FlashcardsLoading />

  return (
    <main className="mx-auto max-w-6xl p-4 sm:p-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-page-title">Flashcards</h1>
        {!!data?.flashcardSets.length && (
          <LinkButton color="primary" variant="solid" to="/review">
            Review due cards
          </LinkButton>
        )}
      </header>

      {!data && (
        <StateMessage
          title="Your flashcards did not load"
          description="Check your connection, then try again."
          action={<Button onClick={() => refetch()}>Try again</Button>}
        />
      )}

      {data?.flashcardSets.length === 0 && (
        <StateMessage
          robot
          title="No flashcards yet"
          description="Open a document and generate flashcards from it. They will all be listed here."
          action={
            <LinkButton color="primary" variant="solid" to="/documents">
              Go to documents
            </LinkButton>
          }
        />
      )}

      {!!data?.flashcardSets.length && (
        <ul className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.flashcardSets.map((flashcardSet) => (
            <FlashcardSetCard
              key={flashcardSet._id}
              flashcardSet={flashcardSet}
            />
          ))}
        </ul>
      )}
    </main>
  )
}

export default Flashcards
