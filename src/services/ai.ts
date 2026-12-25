import { message } from 'antd'
import type { ChatHistoryResponse } from '@/pages/document/core'
import type {
  ChatResponse,
  ExplainConceptResponse,
  SummaryResponse,
} from '@/pages/document/core/types'
import type { ApiReponse, FlashcardSet } from '@/types'
import { apiCall, apiStream } from '@/utils'

// Reading a whole document takes longer than other requests may
const config = { timeout: 120_000 }

const AIService = {
  getChatHistory: async (
    documentId: string,
  ): Promise<Array<ChatHistoryResponse>> => {
    const response = await apiCall<
      string,
      ApiReponse<Array<ChatHistoryResponse>>
    >({
      url: `/ai/chat-history/${documentId}`,
      method: 'GET',
      isShowError: false,
    })
    if (!response?.success) throw new Error(response?.message)
    return response.data
  },

  /** Calls `onText` with the answer so far, each time it grows */
  streamMessage: (
    payload: { documentId: string; question: string },
    onText: (answer: string) => void,
  ): Promise<ChatResponse> => {
    let answer = ''
    return apiStream<typeof payload, ChatResponse>({
      url: '/ai/chat/stream',
      config,
      data: payload,
      onText: (text) => {
        answer += text
        onText(answer)
      },
    })
  },

  generateSummary: async (payload: {
    documentId: string
  }): Promise<SummaryResponse> => {
    const response = await apiCall<
      { documentId: string },
      ApiReponse<SummaryResponse>
    >({
      url: '/ai/generate-summary',
      method: 'POST',
      config,
      data: payload,
    })
    if (!response?.success) throw new Error(response?.message)
    message.success(response.message)
    return response.data
  },

  generateFlashcards: async (payload: {
    documentId: string
    count?: number
    topics?: Array<string>
  }): Promise<FlashcardSet> => {
    const { documentId, count = 10, topics } = payload
    const response = await apiCall<
      { documentId: string; count: number; topics?: Array<string> },
      ApiReponse<FlashcardSet>
    >({
      url: '/ai/generate-flashcards',
      method: 'POST',
      config,
      data: { documentId, count, topics },
    })
    if (!response?.success) throw new Error(response?.message)
    message.success(response.message)
    return response.data
  },

  generateQuiz: async (payload: {
    documentId: string
    numQuestions?: number
    title: string
    topics?: Array<string>
  }): Promise<void> => {
    const { documentId, numQuestions = 5, title, topics } = payload
    const response = await apiCall<typeof payload, ApiReponse<FlashcardSet>>({
      url: '/ai/generate-quiz',
      method: 'POST',
      config,
      data: { documentId, numQuestions, title, topics },
    })
    if (!response?.success) throw new Error(response?.message)
    message.success(response.message)
  },

  explainConcept: async (payload: {
    documentId: string
    concept: string
  }): Promise<ExplainConceptResponse> => {
    const response = await apiCall<
      { documentId: string; concept: string },
      ApiReponse<ExplainConceptResponse>
    >({
      url: '/ai/explain-concept',
      method: 'POST',
      config,
      data: payload,
    })
    if (!response?.success) throw new Error(response?.message)
    message.success(response.message)
    return response.data
  },
}

export default AIService
