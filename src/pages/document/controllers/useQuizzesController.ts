import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useParams } from '@tanstack/react-router'
import { useForm } from 'antd/es/form/Form'
import { useCallback } from 'react'
import type { QuizByDocumentIdResponse } from '@/types'
import { aiService, quizService } from '@/services'
import { useToggle } from '@/hooks'
import { QUERY_KEY } from '@/constants'

const useQuizzesController = () => {
  const {
    value: isGenerateQuizModalOpen,
    open: openGenerateQuizModal,
    close: closeGenerateQuizModal,
  } = useToggle(false)
  const [form] = useForm()
  const queryClient = useQueryClient()

  const { id: documentId } = useParams({
    from: '/_authenticated/documents/$id',
  })

  const {
    data: quizzes = [],
    isLoading,
    // Only when there is nothing to show; a failed refetch keeps the old list
    isLoadingError: isError,
    refetch,
  } = useQuery<Array<QuizByDocumentIdResponse>>({
    queryKey: [QUERY_KEY.QUIZZES, documentId],
    queryFn: () => quizService.getQuizzesByDocumentId(documentId),
    enabled: !!documentId,
  })

  const { mutate: generateQuizMutation, isPending: isGeneratingQuiz } =
    useMutation({
      mutationFn: aiService.generateQuiz,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY.DOCUMENTS] })
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEY.QUIZZES, documentId],
        })
        closeGenerateQuizModal()
        form.resetFields()
      },
    })

  const handleCloseGenerateQuizModal = () => {
    closeGenerateQuizModal()
    form.resetFields()
  }

  const handleGenerateQuiz = useCallback(async () => {
    // The form shows its own errors, so a failed check only stops the request
    const values = await form.validateFields().catch(() => null)
    if (!values) return

    generateQuizMutation({
      documentId,
      numQuestions: values.numQuestions || 5,
      title: values.title,
    })
  }, [form.validateFields, generateQuizMutation, documentId])

  return {
    documentId,
    form,
    quizzes,
    isLoading,
    isError,
    refetch,
    isGeneratingQuiz,
    isGenerateQuizModalOpen,
    handleGenerateQuiz,
    openGenerateQuizModal,
    handleCloseGenerateQuizModal,
  }
}

export default useQuizzesController
