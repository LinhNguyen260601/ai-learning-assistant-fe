import { createFileRoute } from '@tanstack/react-router'
import { QuizTaking, QuizTakingSkeleton } from '@/pages/quizzes'

export const Route = createFileRoute('/_authenticated/quizzes/$id/')({
  component: QuizTaking,
  pendingComponent: QuizTakingSkeleton,
})
