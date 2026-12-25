import { useQueryClient } from '@tanstack/react-query'
import type { FlashcardSet, FlashcardSetsResponse } from '@/types'
import { QUERY_KEY } from '@/constants'
import { addFlashcardSet, replaceFlashcardSet } from '@/pages/document/core'

/** Keeps the loaded flashcard sets right after a card or a set was saved */
const useFlashcardSetCache = () => {
  const queryClient = useQueryClient()
  const queryKey = [QUERY_KEY.FLASHCARD_SETS]

  const showUpdatedSet = async (updated: FlashcardSet) => {
    // An older list that is still loading would undo the change
    await queryClient.cancelQueries({ queryKey })
    queryClient.setQueryData<FlashcardSetsResponse>(
      queryKey,
      (current) => current && replaceFlashcardSet(current, updated),
    )
    queryClient.invalidateQueries({ queryKey: [QUERY_KEY.DASHBOARD] })
  }

  const showNewSet = async (created: FlashcardSet) => {
    await queryClient.cancelQueries({ queryKey })
    queryClient.setQueryData<FlashcardSetsResponse>(
      queryKey,
      (current) => current && addFlashcardSet(current, created),
    )
    queryClient.invalidateQueries({ queryKey: [QUERY_KEY.DASHBOARD] })
    // The documents list shows how many sets each document has
    queryClient.invalidateQueries({ queryKey: [QUERY_KEY.DOCUMENTS] })
  }

  /** For a failed change: the card may be gone, or changed in another tab */
  const reloadSets = () => {
    queryClient.invalidateQueries({ queryKey })
  }

  return { showUpdatedSet, showNewSet, reloadSets }
}

export default useFlashcardSetCache
