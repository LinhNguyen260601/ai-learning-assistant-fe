import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { QUERY_KEY } from '@/constants'
import { getPracticeTitle, getWeakTopics } from '@/pages/document/core'
import { aiService, quizService } from '@/services'

const useWeakTopicsController = (documentId: string) => {
  const queryClient = useQueryClient()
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

  return {
    weakTopics,
    isGeneratingQuiz,
    isGeneratingFlashcards,
    handleGenerateQuiz: () =>
      generateQuiz({ documentId, topics, title: getPracticeTitle(topics) }),
    handleGenerateFlashcards: () => generateFlashcards({ documentId, topics }),
  }
}

export default useWeakTopicsController
