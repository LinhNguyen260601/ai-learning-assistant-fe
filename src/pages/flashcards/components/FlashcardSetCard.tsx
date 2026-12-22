import type { FlashcardSet } from '@/types'
import { LinkButton } from '@/components'
import FlashcardSetSummary from '@/pages/flashcards/components/FlashcardSetSummary'

const FlashcardSetCard = ({ flashcardSet }: { flashcardSet: FlashcardSet }) => (
  <li className="rounded-control border border-line bg-white p-5">
    <FlashcardSetSummary flashcardSet={flashcardSet} heading="h2" />
    <LinkButton
      color="primary"
      variant="outlined"
      to="/documents/$id"
      params={{ id: flashcardSet.documentId }}
      search={{ tab: 'flashcards', flashcardSetId: flashcardSet._id }}
      className="mt-4"
    >
      Study
    </LinkButton>
  </li>
)

export default FlashcardSetCard
