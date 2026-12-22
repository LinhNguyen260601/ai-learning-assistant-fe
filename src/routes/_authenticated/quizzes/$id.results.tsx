import { createFileRoute } from '@tanstack/react-router'
import { QuizResults, QuizResultsSkeleton } from '@/pages/quizzes'

export const Route = createFileRoute('/_authenticated/quizzes/$id/results')({
  component: QuizResults,
  pendingComponent: QuizResultsSkeleton,
})
