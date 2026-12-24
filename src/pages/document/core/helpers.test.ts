import { expect, it } from 'vitest'
import {
  getCitedPage,
  getPageFromSearch,
  getWeakTopics,
  linkCitations,
} from '@/pages/document/core/helpers'

it('turns citations into page links and leaves other brackets alone', () => {
  expect(linkCitations('A [p. 2] [p. 3]. Use `[]` and [1].')).toBe(
    'A [p. 2](#page-2) [p. 3](#page-3). Use `[]` and [1].',
  )
  expect(getCitedPage('#page-12')).toBe(12)
  expect(getCitedPage('https://example.com/#page-1')).toBeUndefined()
})

it('ignores a page in the URL that is not a page number', () => {
  expect([12, '3', 0, -1, 1.5, 'x', undefined].map(getPageFromSearch)).toEqual([
    12,
    3,
    ...Array(5).fill(undefined),
  ])
})

it('keeps at most five topics below 70 percent', () => {
  const topics = [10, 20, 30, 40, 50, 60, 70, 90].map((accuracy) => ({
    topic: `Topic ${accuracy}`,
    correct: 0,
    total: 1,
    accuracy,
  }))
  expect(getWeakTopics(topics).map(({ accuracy }) => accuracy)).toEqual([
    10, 20, 30, 40, 50,
  ])
})
