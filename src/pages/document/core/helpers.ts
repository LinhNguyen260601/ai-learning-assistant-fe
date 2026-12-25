import type { DocumentTab, StatusNotice } from '@/pages/document/core/types'
import type { Document, TopicResult } from '@/types'
import { DocumentStatus } from '@/types'

const DOCUMENT_TABS: Array<DocumentTab> = [
  'content',
  'chat',
  'ai-actions',
  'flashcards',
  'quiz',
]

/** The tab named in the URL, or reading when it is missing or unknown */
export const getActiveTab = (tab: string | undefined): DocumentTab =>
  DOCUMENT_TABS.find((known) => known === tab) ?? 'content'

const CITED_PAGE_LINK = /^#page-(\d+)$/

/** Turns citations such as [p. 12] into Markdown links that `getCitedPage` can read */
export const linkCitations = (answer: string): string =>
  answer.replace(/\[p\. (\d+)\](?!\()/g, '[p. $1](#page-$1)')

export const getCitedPage = (href: string | undefined): number | undefined => {
  const page = href?.match(CITED_PAGE_LINK)?.[1]
  return page ? Number(page) : undefined
}

/** The page in the URL, or undefined when it is missing or not a page number */
export const getPageFromSearch = (page: unknown): number | undefined => {
  const value = Number(page)
  return Number.isInteger(value) && value > 0 ? value : undefined
}

const WEAK_BELOW = 70
const MAX_WEAK_TOPICS = 5

/** The topics to practise first. The API sends the weakest ones first */
export const getWeakTopics = (
  results: Array<TopicResult>,
): Array<TopicResult> =>
  results
    .filter(({ accuracy }) => accuracy < WEAK_BELOW)
    .slice(0, MAX_WEAK_TOPICS)

export const getPracticeTitle = (topics: Array<string>): string =>
  `Practice: ${topics.join(', ')}`

const PROCESSING_NOTICE: StatusNotice = {
  label: 'Processing',
  title: 'Still reading this PDF',
  description:
    'You can read it now. Chat, summaries, flashcards and quizzes open when it is done.',
  isProcessing: true,
  canRetry: false,
}

const FAILURE_NOTICES: Record<
  NonNullable<Document['failureReason']>,
  StatusNotice
> = {
  unreadable: {
    label: 'Could not read this PDF',
    title: 'This PDF could not be read',
    description: 'Try again. If it keeps failing, upload the file again.',
    isProcessing: false,
    canRetry: true,
  },
  no_text: {
    label: 'No readable text',
    title: 'This PDF has no readable text',
    description:
      'It may be a scan. You can still read it here, but the AI cannot use it.',
    isProcessing: false,
    canRetry: false,
  },
}

/** What to tell the student about a document, or null when it is ready */
export const getStatusNotice = ({
  status,
  failureReason = 'unreadable',
}: Document): StatusNotice | null => {
  if (status === DocumentStatus.PROCESSING) return PROCESSING_NOTICE
  if (status === DocumentStatus.FAILED) return FAILURE_NOTICES[failureReason]
  return null
}

const STATUS_POLL_MS = 3000

/** How soon to ask for the documents again, or false when none will change */
export const getStatusPollInterval = (
  documents: Array<Document>,
): number | false =>
  documents.some(({ status }) => status === DocumentStatus.PROCESSING) &&
  STATUS_POLL_MS

const NEAR_BOTTOM_PX = 80

type ScrollPosition = Pick<
  Element,
  'scrollTop' | 'scrollHeight' | 'clientHeight'
>

/**
 * Whether the chat should keep up with new text. Scrolling up stops it, and
 * reaching the bottom starts it again. Anything else, such as the steps of a
 * smooth scroll down, changes nothing.
 */
export const getIsFollowing = (
  wasFollowing: boolean,
  previousTop: number,
  { scrollTop, scrollHeight, clientHeight }: ScrollPosition,
): boolean => {
  const distance = scrollHeight - scrollTop - clientHeight
  // Shorter text also moves the page up, but leaves it at the very end
  if (distance <= 1) return true
  if (scrollTop < previousTop) return false
  if (distance < NEAR_BOTTOM_PX) return true
  return wasFollowing
}

/**
 * What to say when documents went from processing to ready. Empty when the
 * statuses changed in another way, null when they did not change.
 */
export const getReadyAnnouncement = (
  before: Array<Document>,
  now: Array<Document>,
): string | null => {
  const statusBefore = new Map(before.map(({ _id, status }) => [_id, status]))
  const changed = now.filter(
    ({ _id, status }) => statusBefore.get(_id) !== status,
  )
  if (!changed.length) return null
  return changed
    .filter(
      ({ _id, status }) =>
        status === DocumentStatus.READY &&
        statusBefore.get(_id) === DocumentStatus.PROCESSING,
    )
    .map(({ title }) => `${title} is ready`)
    .join('. ')
}
