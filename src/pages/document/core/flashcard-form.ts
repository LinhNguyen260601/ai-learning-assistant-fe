import type { Rule } from 'antd/es/form'
import type {
  Difficulty,
  FlashcardCard,
  FlashcardInput,
  FlashcardSet,
  FlashcardSetsResponse,
} from '@/types'
import { DIFFICULTY_LABEL } from '@/constants'

// Same limits as the API
export const QUESTION_MAX = 500
export const ANSWER_MAX = 10_000

const getTextRules = (emptyMessage: string, max: number): Array<Rule> => [
  { required: true, whitespace: true, message: emptyMessage },
  {
    max,
    // The API does not count spaces around the text either
    transform: (value?: string) => value?.trim(),
    message: `Use ${max.toLocaleString('en-US')} characters or fewer`,
  },
]

export const QUESTION_RULES = getTextRules('Enter a question', QUESTION_MAX)
export const ANSWER_RULES = getTextRules('Enter an answer', ANSWER_MAX)

export const DIFFICULTY_OPTIONS = (
  Object.keys(DIFFICULTY_LABEL) as Array<Difficulty>
).map((value) => ({ value, label: DIFFICULTY_LABEL[value] }))

/** What the form shows first: the card being edited, or an empty new card */
export const getCardFormValues = (card?: FlashcardCard): FlashcardInput => ({
  question: card?.question ?? '',
  answer: card?.answer ?? '',
  difficulty: card?.difficulty ?? 'medium',
})

export const trimCard = (card: FlashcardInput): FlashcardInput => ({
  ...card,
  question: card.question.trim(),
  answer: card.answer.trim(),
})

export const replaceFlashcardSet = (
  current: FlashcardSetsResponse,
  updated: FlashcardSet,
): FlashcardSetsResponse => ({
  ...current,
  flashcardSets: current.flashcardSets.map((set) =>
    set._id === updated._id ? updated : set,
  ),
})
