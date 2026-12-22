import type { DashboardResponse } from '@/pages/dashboard/core/types'
import type { Document } from '@/types'

export interface ActivityItemProps {
  id: string
  title: string
  date: Date | null
  documentId: string
  type: 'document' | 'quiz'
}

const toDate = (value: string | null): Date | null => {
  const date = new Date(value ?? '')
  return isNaN(date.getTime()) ? null : date
}

const getTime = (date: Date | null) => date?.getTime() ?? 0

/** Merges opened documents and taken quizzes into one list, newest first */
export const toRecentActivity = ({
  documents,
  quizzes,
}: DashboardResponse['recentActivity']): Array<ActivityItemProps> =>
  [
    ...documents.map(
      (document): ActivityItemProps => ({
        id: document._id,
        type: 'document',
        title: document.title,
        documentId: document._id,
        date: toDate(document.lastAccessed),
      }),
    ),
    // The API also sends quizzes nobody has taken yet
    ...quizzes
      .filter(({ completedAt }) => completedAt)
      .map(
        (quiz): ActivityItemProps => ({
          id: quiz._id,
          type: 'quiz',
          title: quiz.title,
          documentId: quiz.documentId,
          date: toDate(quiz.completedAt),
        }),
      ),
  ].sort((a, b) => getTime(b.date) - getTime(a.date))

export const getLatestDocument = (
  documents: Array<Document>,
): Document | undefined =>
  [...documents].sort(
    (a, b) => getTime(toDate(b.lastAccessed)) - getTime(toDate(a.lastAccessed)),
  )[0]
