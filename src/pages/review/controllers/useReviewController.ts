import { useMutation, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import type { DueCard, Rating } from '@/types'
import { QUERY_KEY } from '@/constants'
import { flashcardsService } from '@/services'
import { isNotFoundError } from '@/utils'

interface Progress {
  position: number
  isFlipped: boolean
  /** Forgotten cards, and cards whose rating was not saved, come round again */
  repeats: Array<DueCard>
}

const START: Progress = { position: 0, isFlipped: false, repeats: [] }

const useReviewController = () => {
  const [session, setSession] = useState(1)
  const [{ position, isFlipped, repeats }, setProgress] = useState(START)

  const { data, isPending, refetch } = useQuery({
    queryKey: [QUERY_KEY.DUE_CARDS, session],
    queryFn: flashcardsService.getDueCards,
    // Ratings make the list old at once, so it is only good for one session
    gcTime: 0,
    staleTime: Infinity,
  })

  const { mutateAsync: review, isPending: isSaving } = useMutation({
    mutationFn: flashcardsService.reviewFlashcard,
  })

  const dueCards = data?.cards ?? []
  const queue = [...dueCards, ...repeats]
  const currentCard = queue.at(position)

  const repeat = (card: DueCard) =>
    setProgress((current) => ({
      ...current,
      repeats: [...current.repeats, card],
    }))

  /** Drops a deleted card from what is left. Cards already passed keep their place */
  const drop = (cardId: string) =>
    setProgress((current) => {
      const next = current.position - dueCards.length
      const isOnScreen = next >= 0 && current.repeats[next]?._id === cardId
      return {
        ...current,
        isFlipped: current.isFlipped && !isOnScreen,
        repeats: current.repeats.filter(
          (card, index) => index < next || card._id !== cardId,
        ),
      }
    })

  const handleRate = (rating: Rating) => {
    if (!currentCard) return
    if (rating === 'again') repeat(currentCard)
    setProgress((current) => ({
      ...current,
      position: position + 1,
      isFlipped: false,
    }))
    review({ cardId: currentCard._id, rating }).catch((error) => {
      if (isNotFoundError(error)) drop(currentCard._id)
      else if (rating !== 'again') repeat(currentCard)
    })
  }

  const handleFlip = () =>
    setProgress((current) => ({ ...current, isFlipped: !current.isFlipped }))

  const handleNextSession = () => {
    setSession(session + 1)
    setProgress(START)
  }

  return {
    isPending,
    isError: !isPending && !data,
    refetch,
    isSaving,
    isFlipped,
    currentCard,
    position,
    queueLength: queue.length,
    remaining: data ? data.total - data.cards.length : 0,
    handleFlip,
    handleRate,
    handleNextSession,
  }
}

export default useReviewController
