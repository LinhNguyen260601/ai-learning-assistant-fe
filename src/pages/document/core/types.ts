import type { Document } from '@/types'

export type DocumentTab =
  | 'content'
  | 'chat'
  | 'ai-actions'
  | 'flashcards'
  | 'quiz'

/** Why the study tools are closed for a document */
export interface StatusNotice {
  /** Short text for the document's card */
  label: string
  title: string
  description: string
  isProcessing: boolean
  canRetry: boolean
}

export type MessageRole = 'user' | 'assistant'

export interface DocumentsResponse {
  documents: Array<Document>
  count: number
}

export interface ChatHistoryResponse {
  role: MessageRole
  content: string
  relevantChunks: Array<number>
  _id: string
  timestamp: string
}

export interface Message {
  role: MessageRole
  relevantChunks?: Array<number>
  content: string
  timestamp?: string
}

export interface ChatResponse {
  question: string
  answer: string
  relevantChunks: Array<number>
  chatHistoryId: string
}

export interface SummaryResponse {
  documentId: string
  title: string
  summary: string
}

export interface ExplainConceptResponse {
  concept: string
  explanation: string
  relevantChunks: Array<number>
}
