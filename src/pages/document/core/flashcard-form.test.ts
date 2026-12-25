import { expect, it } from 'vitest'
import {
  getCardFormValues,
  replaceFlashcardSet,
} from '@/pages/document/core/flashcard-form'
import { makeFlashcardSet } from '@/test/fixtures'

it('replaces only the set that changed', () => {
  const first = makeFlashcardSet()
  const second = { ...makeFlashcardSet(), _id: 's2' }
  const updated = { ...makeFlashcardSet(1), _id: 's2' }
  const current = { flashcardSets: [first, second], count: 2 }

  expect(replaceFlashcardSet(current, updated)).toEqual({
    flashcardSets: [first, updated],
    count: 2,
  })
})

it('starts a new card empty, with medium difficulty', () => {
  expect(getCardFormValues()).toEqual({
    question: '',
    answer: '',
    difficulty: 'medium',
  })
})

it('starts from the text of the card being edited', () => {
  expect(getCardFormValues(makeFlashcardSet().cards[1])).toEqual({
    question: 'Question 2',
    answer: 'Answer 2',
    difficulty: 'easy',
  })
})
