import { message } from 'antd'
import type {
  ApiReponse,
  DueCardsResponse,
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
}

export default FlashcardsService
