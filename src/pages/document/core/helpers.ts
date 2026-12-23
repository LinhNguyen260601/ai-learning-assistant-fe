import type { DocumentTab } from '@/pages/document/core/types'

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
