import { useMutation } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import type { FlashcardCard, FlashcardInput } from '@/types'
import { useToggle } from '@/hooks'
import useFlashcardSetCache from '@/pages/document/controllers/useFlashcardSetCache'
import { trimCard } from '@/pages/document/core'
import { flashcardsService } from '@/services'

/** The dialog that adds a card to a set, or edits one of its cards */
const useFlashcardEditor = (setId: string) => {
  const { value: isFormOpen, open, close } = useToggle(false)
  // Stays set while the dialog closes, so its title does not change on the way
  const [editingCard, setEditingCard] = useState<FlashcardCard>()
  // `isPending` is a render late, which lets a second click through
  const isSavingRef = useRef(false)
  const { showUpdatedSet, reloadSets } = useFlashcardSetCache()

  const { mutate: saveCard, isPending: isSaving } = useMutation({
    mutationFn: (card: FlashcardInput) =>
      editingCard
        ? flashcardsService.updateCard({ setId, cardId: editingCard._id, card })
        : flashcardsService.addCard({ setId, card }),
    onSuccess: async (updated) => {
      await showUpdatedSet(updated)
      close()
    },
    onError: reloadSets,
    onSettled: () => {
      isSavingRef.current = false
    },
  })

  const openAdd = () => {
    setEditingCard(undefined)
    open()
  }

  const openEdit = (card: FlashcardCard) => {
    setEditingCard(card)
    open()
  }

  const closeForm = () => {
    if (!isSavingRef.current) close()
  }

  const handleSave = (card: FlashcardInput) => {
    if (isSavingRef.current) return
    isSavingRef.current = true
    saveCard(trimCard(card))
  }

  return {
    isFormOpen,
    editingCard,
    isSaving,
    openAdd,
    openEdit,
    closeForm,
    handleSave,
  }
}

export default useFlashcardEditor
