import { expect, it } from 'vitest'
import {
  getCitedPage,
  getIsFollowing,
  getPageFromSearch,
  getReadyAnnouncement,
  getStatusNotice,
  getStatusPollInterval,
  getWeakTopics,
  linkCitations,
} from '@/pages/document/core/helpers'
import { makeDocument } from '@/test/fixtures'
import { DocumentStatus } from '@/types'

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

const processing = makeDocument({ status: DocumentStatus.PROCESSING })
const unreadable = makeDocument({
  status: DocumentStatus.FAILED,
  failureReason: 'unreadable',
})

it('explains why a document is not ready', () => {
  expect(getStatusNotice(makeDocument())).toBeNull()
  expect(getStatusNotice(processing)).toEqual({
    label: 'Processing',
    title: 'Still reading this PDF',
    description:
      'You can read it now. Chat, summaries, flashcards and quizzes open when it is done.',
    isProcessing: true,
    canRetry: false,
  })
  expect(getStatusNotice(unreadable)).toEqual({
    label: 'Could not read this PDF',
    title: 'This PDF could not be read',
    description: 'Try again. If it keeps failing, upload the file again.',
    isProcessing: false,
    canRetry: true,
  })
  expect(
    getStatusNotice(
      makeDocument({
        status: DocumentStatus.FAILED,
        failureReason: 'no_text',
      }),
    ),
  ).toEqual({
    label: 'No readable text',
    title: 'This PDF has no readable text',
    description:
      'It may be a scan. You can still read it here, but the AI cannot use it.',
    isProcessing: false,
    canRetry: false,
  })
})

it('lets documents that failed before reasons were saved be retried', () => {
  expect(
    getStatusNotice(makeDocument({ status: DocumentStatus.FAILED })),
  ).toEqual(getStatusNotice(unreadable))
})

it('asks again only while a document is processing', () => {
  expect(getStatusPollInterval([makeDocument(), processing])).toBe(3000)
  expect(getStatusPollInterval([makeDocument(), unreadable])).toBe(false)
  expect(getStatusPollInterval([])).toBe(false)
})

it('follows new text until the student scrolls up', () => {
  const at = (scrollTop: number) => ({
    scrollTop,
    scrollHeight: 1000,
    clientHeight: 400,
  })
  expect(getIsFollowing(true, 600, at(570))).toBe(false)
  expect(getIsFollowing(false, 300, at(400))).toBe(false)
  expect(getIsFollowing(false, 400, at(560))).toBe(true)
  // On its way down after new text
  expect(getIsFollowing(true, 100, at(300))).toBe(true)
  // The text became shorter, which moves the page up but keeps it at the end
  expect(getIsFollowing(true, 900, at(600))).toBe(true)
})

it('announces only PDFs that went from processing to ready', () => {
  const ready = makeDocument()
  const failed = makeDocument({ status: DocumentStatus.FAILED })
  expect(getReadyAnnouncement([processing], [ready])).toBe('Biology is ready')
  expect(getReadyAnnouncement([processing], [processing])).toBeNull()
  expect(getReadyAnnouncement([ready], [ready])).toBeNull()
  // Clears the last one, so the same PDF can be announced again
  expect(getReadyAnnouncement([failed], [processing])).toBe('')
  expect(getReadyAnnouncement([processing], [failed])).toBe('')
  // Not seen before, such as on the first load
  expect(getReadyAnnouncement([], [ready])).toBe('')
})
