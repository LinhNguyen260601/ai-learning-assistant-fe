export enum DocumentStatus {
  PROCESSING = 'processing',
  READY = 'ready',
  FAILED = 'failed',
}

export interface DocumentChunk {
  content: string
  pageNumber: number
  chunkIndex: number
  _id: string
}

export interface Document {
  _id: string
  userId: string
  title: string
  fileName: string
  filePath: string
  /** Picture of the first page. Older documents may not have one. */
  thumbnailUrl?: string
  fileSize: number
  status: DocumentStatus
  /** Only for failed documents. Older ones do not have it. */
  failureReason?: 'unreadable' | 'no_text'
  lastAccessed: string
  flashcardCount: number
  quizCount: number
  uploadDate: string
  extractedText?: string
  chunks?: Array<DocumentChunk>
}
