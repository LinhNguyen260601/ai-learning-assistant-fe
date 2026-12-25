import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useParams } from '@tanstack/react-router'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { TextAreaRef } from 'antd/es/input/TextArea'
import type { ChatHistoryResponse, Message } from '@/pages/document/core'
import { getIsFollowing } from '@/pages/document/core'
import { aiService } from '@/services'
import { QUERY_KEY } from '@/constants'

const useChatController = () => {
  const { id: documentId } = useParams({
    from: '/_authenticated/documents/$id',
  })
  const [inputValue, setInputValue] = useState('')
  const [answerSoFar, setAnswerSoFar] = useState('')

  const inputRef = useRef<TextAreaRef>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const isFollowing = useRef(true)
  const lastScrollTop = useRef(0)
  const queryClient = useQueryClient()

  const scrollToBottom = () => {
    if (!isFollowing.current) return
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    messagesEndRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    })
  }

  const { data: chatHistory, isLoading: isLoadingChatHistory } = useQuery<
    Array<ChatHistoryResponse>
  >({
    queryKey: [QUERY_KEY.CHAT_HISTORY, documentId],
    queryFn: () => aiService.getChatHistory(documentId),
    enabled: !!documentId,
    retry: 0,
  })

  const {
    mutate: sendMessageMutation,
    isPending: isSending,
    variables: sending,
  } = useMutation({
    mutationFn: (payload: { documentId: string; question: string }) =>
      aiService.streamMessage(payload, setAnswerSoFar),
    onSuccess: (data, { documentId: sentTo, question }) => {
      const queryKey = [QUERY_KEY.CHAT_HISTORY, sentTo]
      queryClient.setQueryData<Array<Message>>(queryKey, (history = []) => [
        ...history,
        { role: 'user', content: question },
        { role: 'assistant', content: data.answer },
      ])
      queryClient.invalidateQueries({ queryKey })
    },
    onError: (error, { question }) => {
      console.error('Chat error:', error)
      // Give the question back, above anything typed in the meantime
      setInputValue((draft) =>
        draft.trim() ? `${question}\n${draft}` : question,
      )
    },
  })

  // The question on its way stays apart from the saved history, so a history
  // refetch that finishes late cannot remove it
  const pendingQuestion =
    isSending && sending.documentId === documentId ? sending.question : null

  const messages = useMemo<Array<Message>>(
    () => [
      ...(chatHistory ?? []),
      ...(pendingQuestion === null
        ? []
        : [{ role: 'user' as const, content: pendingQuestion }]),
    ],
    [chatHistory, pendingQuestion],
  )

  const pendingAnswer = pendingQuestion === null ? '' : answerSoFar

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    // Smooth scrolling would fall behind text that keeps growing
    if (pendingAnswer && isFollowing.current)
      messagesEndRef.current?.scrollIntoView()
  }, [pendingAnswer])

  const handleScroll = ({ currentTarget }: React.UIEvent) => {
    isFollowing.current = getIsFollowing(
      isFollowing.current,
      lastScrollTop.current,
      currentTarget,
    )
    lastScrollTop.current = currentTarget.scrollTop
  }

  const handleInputChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(event.target.value)
  }

  const handleStarterClick = (question: string) => {
    setInputValue(question)
    inputRef.current?.focus()
  }

  const handleSend = useCallback(() => {
    if (!inputValue.trim() || isSending) return

    const question = inputValue.trim()
    setInputValue('')
    // Before sending, or the last answer would show again for a moment
    setAnswerSoFar('')
    isFollowing.current = true
    sendMessageMutation({ documentId, question })
  }, [inputValue, isSending, documentId, sendMessageMutation])

  const handleKeyPress = useCallback(
    (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
      // Enter also confirms a word in Vietnamese and other input methods.
      // Safari reports that key press as 229 instead of setting `isComposing`
      const { isComposing, keyCode } = event.nativeEvent
      if (isComposing || keyCode === 229) return

      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault()
        handleSend()
      }
    },
    [handleSend],
  )

  return {
    messages,
    inputRef,
    isSending,
    inputValue,
    pendingAnswer,
    isLoadingChatHistory,
    messagesEndRef,
    handleSend,
    handleScroll,
    handleKeyPress,
    handleInputChange,
    handleStarterClick,
  }
}

export default useChatController
