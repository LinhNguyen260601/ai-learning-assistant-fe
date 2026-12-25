import { useMutation, useQuery } from '@tanstack/react-query'
import { useParams } from '@tanstack/react-router'
import { useRef, useState } from 'react'
import type { Message } from '@/pages/document/core'
import type { FlashcardInput } from '@/types'
import { QUERY_KEY } from '@/constants'
import { useToggle } from '@/hooks'
import useFlashcardSetCache from '@/pages/document/controllers/useFlashcardSetCache'
import {
  NEW_SET,
  getAnswerCard,
  getDocumentSets,
  getSetOptions,
  getTargetSetId,
  trimCard,
} from '@/pages/document/core'
import { flashcardsService } from '@/services'

/** The dialog that saves a chat answer as a flashcard */
const useSaveAnswerController = () => {
  const { id: documentId } = useParams({
    from: '/_authenticated/documents/$id',
  })
  const { value: isOpen, open, close } = useToggle(false)
  const [initialCard, setInitialCard] = useState<FlashcardInput>()
  const [lastSetId, setLastSetId] = useState<string>()
  const [chosenSetId, setChosenSetId] = useState<string>()
  // `isPending` is a render late, which lets a second click through
  const isSavingRef = useRef(false)
  const { showUpdatedSet, showNewSet, reloadSets } = useFlashcardSetCache()

  const {
    data,
    isPending,
    // Only when there is nothing to show; a failed refetch keeps the old list
    isLoadingError: isSetsError,
    isFetching: isFetchingSets,
    refetch,
  } = useQuery({
    queryKey: [QUERY_KEY.FLASHCARD_SETS],
    queryFn: flashcardsService.getFlashcardSets,
    enabled: isOpen,
  })

  const sets = getDocumentSets(data?.flashcardSets ?? [], documentId)
  const targetSetId = getTargetSetId(sets, chosenSetId)
  const hasSets = sets.length > 0
  // An old list may miss the first set, for example one generated just now
  const isLoadingSets = isPending || (!hasSets && isFetchingSets)
  // Without the list, a card could end up in a new set nobody asked for
  const canSave = !!data && !isLoadingSets

  const { mutate: saveCard, isPending: isSaving } = useMutation({
    mutationFn: async ({
      setId,
      card,
    }: {
      setId: string
      card: FlashcardInput
    }) => {
      if (setId === NEW_SET) {
        const created = await flashcardsService.createSet({ documentId, card })
        await showNewSet(created)
        return created
      }
      const updated = await flashcardsService.addCard({ setId, card })
      await showUpdatedSet(updated)
      return updated
    },
    onSuccess: ({ _id }) => {
      setLastSetId(_id)
      close()
    },
    onError: reloadSets,
    onSettled: () => {
      isSavingRef.current = false
    },
  })

  const openFor = (messages: Array<Message>, index: number) => {
    setInitialCard(getAnswerCard(messages, index))
    setChosenSetId(lastSetId)
    open()
  }

  const handleCancel = () => {
    if (!isSavingRef.current) close()
  }

  const handleSave = (card: FlashcardInput) => {
    if (isSavingRef.current || !canSave) return
    isSavingRef.current = true
    saveCard({ setId: targetSetId, card: trimCard(card) })
  }

  return {
    isOpen,
    initialCard,
    isSaving,
    canSave,
    hasSets,
    setOptions: getSetOptions(sets),
    targetSetId,
    isLoadingSets,
    isSetsError,
    isFetchingSets,
    openFor,
    chooseSet: setChosenSetId,
    retrySets: () => refetch(),
    handleSave,
    handleCancel,
  }
}

export default useSaveAnswerController
