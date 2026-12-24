import type { DocumentTab } from '@/pages/document/core/types'
import type { TopicResult } from '@/types'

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
