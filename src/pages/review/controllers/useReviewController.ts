import { useMutation, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import type { DueCard, Rating } from '@/types'
import { QUERY_KEY } from '@/constants'
import { useToggle } from '@/hooks'
import { flashcardsService } from '@/services'

const useReviewController = () => {
  const [session, setSession] = useState(1)
  const [position, setPosition] = useState(0)
  // Forgotten cards, and cards whose rating was not saved, come round again
  const [repeats, setRepeats] = useState<Array<DueCard>>([])
  const { value: isFlipped, toggle, close } = useToggle(false)

  const { data, isPending, refetch } = useQuery({
    queryKey: [QUERY_KEY.DUE_CARDS, session],
    queryFn: flashcardsService.getDueCards,
    // Ratings make the list old at once, so it is only good for one session
    gcTime: 0,
    staleTime: Infinity,
  })

  const repeat = (card: DueCard) => setRepeats((cards) => [...cards, card])

  const { mutateAsync: review, isPending: isSaving } = useMutation({
    mutationFn: flashcardsService.reviewFlashcard,
  })

  const queue = [...(data?.cards ?? []), ...repeats]
  const currentCard = queue.at(position)

  const handleRate = (rating: Rating) => {
    if (!currentCard) return
    if (rating === 'again') repeat(currentCard)

    review({ cardId: currentCard._id, rating }).catch(() => {
      if (rating !== 'again') repeat(currentCard)
    })
    setPosition(position + 1)
    close()
  }

  const handleNextSession = () => {
    setSession(session + 1)
    setPosition(0)
    setRepeats([])
    close()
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
    handleFlip: toggle,
    handleRate,
    handleNextSession,
  }
}

export default useReviewController
