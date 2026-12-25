import { useQueryClient } from '@tanstack/react-query'
import type { FlashcardSet, FlashcardSetsResponse } from '@/types'
import { QUERY_KEY } from '@/constants'
import { addFlashcardSet, replaceFlashcardSet } from '@/pages/document/core'

/** Keeps the loaded flashcard sets right after a card or a set was saved */
const useFlashcardSetCache = () => {
  const queryClient = useQueryClient()
  const queryKey = [QUERY_KEY.FLASHCARD_SETS]

  const changeSets = async (
    change: (current: FlashcardSetsResponse) => FlashcardSetsResponse,
  ) => {
    const state = queryClient.getQueryState(queryKey)
    const needsReload =
      state?.fetchStatus === 'fetching' || state?.isInvalidated
    // An older list that is still loading would undo the change
    await queryClient.cancelQueries({ queryKey })
    queryClient.setQueryData<FlashcardSetsResponse>(
      queryKey,
      (current) => current && change(current),
    )
    // The stopped reload may have been bringing a set generated elsewhere
    if (needsReload) queryClient.invalidateQueries({ queryKey })
    queryClient.invalidateQueries({ queryKey: [QUERY_KEY.DASHBOARD] })
  }

  const showUpdatedSet = (updated: FlashcardSet) =>
    changeSets((current) => replaceFlashcardSet(current, updated))

  const showNewSet = async (created: FlashcardSet) => {
    await changeSets((current) => addFlashcardSet(current, created))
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
