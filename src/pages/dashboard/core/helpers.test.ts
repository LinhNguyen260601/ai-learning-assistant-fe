import { expect, it } from 'vitest'
import {
  getLatestDocument,
  toRecentActivity,
} from '@/pages/dashboard/core/helpers'
import { makeDocument, makeQuiz } from '@/test/fixtures'

const recent = {
  documents: [
    makeDocument({ _id: 'd1', lastAccessed: '2026-12-20T00:00:00Z' }),
    makeDocument({ _id: 'd2', lastAccessed: '2026-12-22T00:00:00Z' }),
  ],
  quizzes: [
    makeQuiz({ _id: 'q2', completedAt: null }),
    makeQuiz({ _id: 'q1', completedAt: '2026-12-21T00:00:00Z' }),
  ],
}

it('lists activity newest first, with undated items last', () => {
  const activity = toRecentActivity(recent)
  expect(activity.map(({ id }) => id)).toEqual(['d2', 'q1', 'd1', 'q2'])
  expect(activity.at(-1)?.date).toBeNull()
})

it('points every item at its document', () => {
  expect(toRecentActivity(recent).map(({ documentId }) => documentId)).toEqual([
    'd2',
    'd1',
    'd1',
    'd1',
  ])
})

it('finds the most recently opened document', () => {
  expect(getLatestDocument(recent.documents)?._id).toBe('d2')
  expect(getLatestDocument([])).toBeUndefined()
})
