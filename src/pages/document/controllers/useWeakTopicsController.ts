import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import type { FlashcardSet } from '@/types'
import { QUERY_KEY } from '@/constants'
import {
  getActiveTab,
  getPracticeTitle,
  getWeakTopics,
} from '@/pages/document/core'
import { aiService, quizService } from '@/services'

const useWeakTopicsController = (documentId: string) => {
  const queryClient = useQueryClient()
  const router = useRouter()
  const { data: results = [] } = useQuery({
    queryKey: [QUERY_KEY.TOPIC_RESULTS, documentId],
    queryFn: () => quizService.getTopicResults(documentId),
  })

  const { mutate: generateQuiz, isPending: isGeneratingQuiz } = useMutation({
    mutationFn: aiService.generateQuiz,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY.DOCUMENTS] })
      queryClient.invalidateQueries({
        queryKey: [QUERY_KEY.QUIZZES, documentId],
      })
    },
  })
  const { mutate: generateFlashcards, isPending: isGeneratingFlashcards } =
    useMutation({
      mutationFn: aiService.generateFlashcards,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY.DOCUMENTS] })
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY.FLASHCARD_SETS] })
      },
    })

  const weakTopics = getWeakTopics(results)
  const topics = weakTopics.map(({ topic }) => topic)

  const openFlashcardSet = ({ _id: flashcardSetId }: FlashcardSet) => {
    const { tab }: { tab?: string } = router.state.location.search
    // Making a set takes a few seconds; leave a student who moved on alone
    if (getActiveTab(tab) !== 'quiz') return
    router.navigate({
      to: '/documents/$id',
      params: { id: documentId },
      search: { tab: 'flashcards', flashcardSetId },
    })
  }

  return {
    weakTopics,
    isGeneratingQuiz,
    isGeneratingFlashcards,
    handleGenerateQuiz: () =>
      generateQuiz({ documentId, topics, title: getPracticeTitle(topics) }),
    // Passed to `mutate`, so it is skipped when the student left the document
    handleGenerateFlashcards: () =>
      generateFlashcards(
        { documentId, topics },
        { onSuccess: openFlashcardSet },
      ),
  }
}

export default useWeakTopicsController
