import type { DashboardResponse } from '@/pages/dashboard/core'
import type { Document, Quiz } from '@/types'
import { DocumentStatus } from '@/types'

export const makeDocument = (overrides: Partial<Document> = {}): Document => ({
  _id: 'd1',
  userId: 'u1',
  title: 'Biology',
  fileName: 'biology.pdf',
  filePath: 'biology.pdf',
  fileSize: 2048,
  status: DocumentStatus.READY,
  lastAccessed: '2026-12-20T00:00:00Z',
  flashcardCount: 2,
  quizCount: 1,
  uploadDate: '2026-12-01T00:00:00Z',
  ...overrides,
})

export const makeQuiz = (overrides: Partial<Quiz> = {}): Quiz => ({
  _id: 'q1',
  title: 'Cells',
  documentId: 'd1',
  score: 70,
  totalQuestions: 10,
  completedAt: '2026-12-21T00:00:00Z',
  createdAt: '2026-12-01T00:00:00Z',
  ...overrides,
})

export const makeDashboard = (
  documents: Array<Document>,
  quizzes: Array<Quiz> = [],
): DashboardResponse => ({
  overview: {
    totalDocuments: documents.length,
    totalFlashcardSets: 0,
    totalFlashcards: 0,
    reviewedFlashcards: 0,
    starredFlashcards: 0,
    totalQuizzes: quizzes.length,
    completedQuizzes: 0,
    averageScore: 0,
    studyStreak: 0,
  },
  recentActivity: { documents, quizzes },
})
