import { createFileRoute } from '@tanstack/react-router'
import Flashcards from '@/pages/flashcards'
import { FlashcardsLoading } from '@/pages/flashcards/components'

export const Route = createFileRoute('/_authenticated/flashcards')({
  component: Flashcards,
  pendingComponent: FlashcardsLoading,
})
