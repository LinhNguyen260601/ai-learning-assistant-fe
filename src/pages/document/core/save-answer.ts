import type { Message } from '@/pages/document/core/types'
import type {
  FlashcardInput,
  FlashcardSet,
  FlashcardSetsResponse,
} from '@/types'
import { ANSWER_MAX, QUESTION_MAX } from '@/pages/document/core/flashcard-form'
import { formatCount, formatDate } from '@/utils/format'

/** The choice that saves a card to a set of its own */
export const NEW_SET = 'new'

/** What the student asked to get the answer at `index`, or empty */
export const getQuestionBefore = (
  messages: Array<Message>,
  index: number,
): string => {
  const previous = messages.at(index - 1)
  return index > 0 && previous?.role === 'user' ? previous.content : ''
}

/** The card that keeps the answer at `index` */
export const getAnswerCard = (
  messages: Array<Message>,
  index: number,
): FlashcardInput => ({
  question: getQuestionBefore(messages, index),
  answer: messages[index].content,
  difficulty: 'medium',
})

export const isQuestionTooLong = ({ question }: FlashcardInput): boolean =>
  question.trim().length > QUESTION_MAX

export const isAnswerTooLong = ({ answer }: FlashcardInput): boolean =>
  answer.trim().length > ANSWER_MAX

/** One document's sets, newest first */
export const getDocumentSets = (
  sets: Array<FlashcardSet>,
  documentId: string,
): Array<FlashcardSet> =>
  sets
    .filter((set) => set.documentId === documentId)
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))

const getSetLabel = ({ cards, createdAt }: FlashcardSet): string => {
  const created = formatDate(new Date(createdAt), 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
  return `${formatCount(cards.length, 'flashcard')} · ${created}`
}

export const getSetOptions = (
  sets: Array<FlashcardSet>,
): Array<{ value: string; label: string }> => [
  ...sets.map((set) => ({ value: set._id, label: getSetLabel(set) })),
  { value: NEW_SET, label: 'New set' },
]

/**
 * Where a card goes: the chosen set, or the newest when nothing was chosen or
 * the chosen set is gone. Expects the newest set first.
 */
export const getTargetSetId = (
  sets: Array<FlashcardSet>,
  chosenId?: string,
): string => {
  const isAvailable =
    chosenId === NEW_SET || sets.some(({ _id }) => _id === chosenId)
  if (chosenId && isAvailable) return chosenId
  return sets.length > 0 ? sets[0]._id : NEW_SET
}

export const addFlashcardSet = (
  current: FlashcardSetsResponse,
  created: FlashcardSet,
): FlashcardSetsResponse => ({
  flashcardSets: [created, ...current.flashcardSets],
  count: current.count + 1,
})
