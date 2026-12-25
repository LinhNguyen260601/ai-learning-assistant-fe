import { message } from 'antd'
import type {
  ApiReponse,
  DueCardsResponse,
  FlashcardInput,
  FlashcardSet,
  FlashcardSetsResponse,
  Rating,
} from '@/types'
import { apiCall } from '@/utils'

const FlashcardsService = {
  getFlashcardSets: async (): Promise<FlashcardSetsResponse> => {
    const response = await apiCall<
      undefined,
      ApiReponse<FlashcardSetsResponse>
    >({
      url: '/flashcards',
      method: 'GET',
    })
    if (!response?.success) throw new Error(response?.message)
    return response.data
  },

  deleteFlashcardSet: async (flashcardSetId: string): Promise<void> => {
    const response = await apiCall<undefined, ApiReponse<void>>({
      url: `/flashcards/${flashcardSetId}`,
      method: 'DELETE',
    })
    if (!response?.success) throw new Error(response?.message)
    message.success(response.message)
  },

  getDueCards: async (): Promise<DueCardsResponse> => {
    const response = await apiCall<undefined, ApiReponse<DueCardsResponse>>({
      url: '/flashcards/due',
      method: 'GET',
    })
    if (!response?.success) throw new Error(response?.message)
    return response.data
  },

  reviewFlashcard: async ({
    cardId,
    rating,
  }: {
    cardId: string
    rating: Rating
  }): Promise<void> => {
    const response = await apiCall<{ rating: Rating }, ApiReponse<void>>({
      url: `/flashcards/${cardId}/review`,
      method: 'POST',
      data: { rating },
    })
    if (!response?.success) throw new Error(response?.message)
  },

  toggleStarFlashcard: async (cardId: string): Promise<void> => {
    const response = await apiCall<undefined, ApiReponse<void>>({
      url: `/flashcards/${cardId}/star`,
      method: 'PUT',
    })
    if (!response?.success) throw new Error(response?.message)
  },

  /** Creates a set for a document, with its first card */
  createSet: async ({
    documentId,
    card,
  }: {
    documentId: string
    card: FlashcardInput
  }): Promise<FlashcardSet> => {
    const response = await apiCall<
      FlashcardInput & { documentId: string },
      ApiReponse<FlashcardSet>
    >({
      url: '/flashcards',
      method: 'POST',
      data: { documentId, ...card },
    })
    if (!response?.success) throw new Error(response?.message)
    message.success(response.message)
    return response.data
  },

  addCard: async ({
    setId,
    card,
  }: {
    setId: string
    card: FlashcardInput
  }): Promise<FlashcardSet> => {
    const response = await apiCall<FlashcardInput, ApiReponse<FlashcardSet>>({
      url: `/flashcards/${setId}/cards`,
      method: 'POST',
      data: card,
    })
    if (!response?.success) throw new Error(response?.message)
    message.success(response.message)
    return response.data
  },

  updateCard: async ({
    setId,
    cardId,
    card,
  }: {
    setId: string
    cardId: string
    card: FlashcardInput
  }): Promise<FlashcardSet> => {
    const response = await apiCall<FlashcardInput, ApiReponse<FlashcardSet>>({
      url: `/flashcards/${setId}/cards/${cardId}`,
      method: 'PUT',
      data: card,
    })
    if (!response?.success) throw new Error(response?.message)
    message.success(response.message)
    return response.data
  },

  deleteCard: async ({
    setId,
    cardId,
  }: {
    setId: string
    cardId: string
  }): Promise<FlashcardSet> => {
    const response = await apiCall<undefined, ApiReponse<FlashcardSet>>({
      url: `/flashcards/${setId}/cards/${cardId}`,
      method: 'DELETE',
    })
    if (!response?.success) throw new Error(response?.message)
    message.success(response.message)
    return response.data
  },
}

export default FlashcardsService
