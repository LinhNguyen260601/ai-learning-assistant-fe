import { useMutation } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import type { FlashcardCard, FlashcardInput } from '@/types'
import { useToggle } from '@/hooks'
import useFlashcardSetCache from '@/pages/document/controllers/useFlashcardSetCache'
import { trimCard } from '@/pages/document/core'
import { flashcardsService } from '@/services'

interface EditorTarget {
  setId: string
  /** Without a card, the dialog adds a new one */
  card?: FlashcardCard
}

/** The dialog that adds a card to a set, or edits one of its cards */
const useFlashcardEditor = (setId: string) => {
  const { value: isFormOpen, open, close } = useToggle(false)
  // Set on opening: the dialog can outlive the set on the page, and its title
  // must not change while it closes
  const [target, setTarget] = useState<EditorTarget>({ setId })
  // `isPending` is a render late, which lets a second click through
  const isSavingRef = useRef(false)
  const { showUpdatedSet, reloadSets } = useFlashcardSetCache()

  const { mutate: saveCard, isPending: isSaving } = useMutation({
    mutationFn: (card: FlashcardInput) =>
      target.card
        ? flashcardsService.updateCard({
            setId: target.setId,
            cardId: target.card._id,
            card,
          })
        : flashcardsService.addCard({ setId: target.setId, card }),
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
    setTarget({ setId })
    open()
  }

  const openEdit = (card: FlashcardCard) => {
    setTarget({ setId, card })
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
    editingCard: target.card,
    isSaving,
    openAdd,
    openEdit,
    closeForm,
    handleSave,
  }
}

export default useFlashcardEditor
