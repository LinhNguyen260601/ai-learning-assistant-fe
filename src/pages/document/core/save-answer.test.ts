import { expect, it } from 'vitest'
import type { FlashcardSet } from '@/types'
import {
  NEW_SET,
  addFlashcardSet,
  getDocumentSets,
  getQuestionBefore,
  getSetOptions,
  getTargetSetId,
} from '@/pages/document/core'
import { makeFlashcardSet } from '@/test/fixtures'

const makeSet = (
  _id: string,
  createdAt: string,
  changes: Partial<FlashcardSet> = {},
): FlashcardSet => ({ ...makeFlashcardSet(), _id, createdAt, ...changes })

const older = makeSet('older', '2026-12-20T10:00:00Z')
const newer = makeSet('newer', '2026-12-25T10:00:00Z')

it('takes the question asked just before an answer, however long', () => {
  const question = 'q'.repeat(600)
  const messages = [
    { role: 'assistant' as const, content: 'Welcome' },
    { role: 'user' as const, content: question },
    { role: 'assistant' as const, content: 'First answer' },
    { role: 'assistant' as const, content: 'Second answer' },
  ]
  expect(getQuestionBefore(messages, 2)).toBe(question)
  expect(getQuestionBefore(messages, 0)).toBe('')
  expect(getQuestionBefore(messages, 3)).toBe('')
})

it("lists only the document's sets, newest first", () => {
  const other = makeSet('other', '2026-12-26T10:00:00Z', { documentId: 'd2' })
  expect(getDocumentSets([older, other, newer], 'd1')).toEqual([newer, older])
})

it('describes each set and offers a new one last', () => {
  const single = { ...older, cards: older.cards.slice(0, 1) }
  expect(getSetOptions([newer, single])).toEqual([
    { value: 'newer', label: '3 flashcards · 25 Dec 2026' },
    { value: 'older', label: '1 flashcard · 20 Dec 2026' },
    { value: NEW_SET, label: 'New set' },
  ])
})

it('saves to the chosen set, or else to the newest', () => {
  const sets = [newer, older]
  expect(getTargetSetId(sets, 'older')).toBe('older')
  expect(getTargetSetId(sets, NEW_SET)).toBe(NEW_SET)
  expect(getTargetSetId(sets)).toBe('newer')
  expect(getTargetSetId(sets, 'deleted')).toBe('newer')
  expect(getTargetSetId([])).toBe(NEW_SET)
  expect(getTargetSetId([], 'deleted')).toBe(NEW_SET)
})

it('puts a new set first', () => {
  expect(addFlashcardSet({ flashcardSets: [older], count: 1 }, newer)).toEqual({
    flashcardSets: [newer, older],
    count: 2,
  })
})
