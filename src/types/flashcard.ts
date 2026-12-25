export type Difficulty = 'easy' | 'medium' | 'hard'

export interface FlashcardCard {
  _id: string
  question: string
  answer: string
  difficulty: Difficulty
  lastReviewed?: string | null
  reviewCount: number
  isStarred: boolean
}

/** What a user can write on a card */
export type FlashcardInput = Pick<
  FlashcardCard,
  'question' | 'answer' | 'difficulty'
>

export interface FlashcardSet {
  _id: string
  userId: string
  documentId: string
  cards: Array<FlashcardCard>
  createdAt: string
  updatedAt: string
}

export interface FlashcardSetsResponse {
  flashcardSets: Array<FlashcardSet>
  count: number
}

/** How well a card was remembered. Decides when it comes back */
export type Rating = 'again' | 'hard' | 'good' | 'easy'

export interface DueCard extends FlashcardCard {
  documentId: string
  documentTitle: string
}

export interface DueCardsResponse {
  /** The next cards to review, at most one session */
  cards: Array<DueCard>
  /** All cards due today */
  total: number
}
