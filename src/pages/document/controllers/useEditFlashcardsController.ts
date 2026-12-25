import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import type { FlashcardCard } from '@/types'
import { useToggle } from '@/hooks'
import useFlashcardEditor from '@/pages/document/controllers/useFlashcardEditor'
import useFlashcardSetCache from '@/pages/document/controllers/useFlashcardSetCache'
import { flashcardsService } from '@/services'

const useEditFlashcardsController = (setId: string) => {
  const editor = useFlashcardEditor(setId)
  const { value: isDeleteOpen, open, close } = useToggle(false)
  const [deletingCard, setDeletingCard] = useState<FlashcardCard>()
  const { showUpdatedSet, reloadSets } = useFlashcardSetCache()

  const { mutate: deleteCard, isPending: isDeleting } = useMutation({
    mutationFn: flashcardsService.deleteCard,
    onSuccess: showUpdatedSet,
    onError: reloadSets,
    onSettled: close,
  })

  const handleDeleteClick = (card: FlashcardCard) => {
    setDeletingCard(card)
    open()
  }

  const handleDeleteConfirm = () => {
    if (deletingCard && !isDeleting)
      deleteCard({ setId, cardId: deletingCard._id })
  }

  const handleDeleteCancel = () => {
    if (!isDeleting) close()
  }

  return {
    ...editor,
    deletingCard,
    isDeleteOpen,
    isDeleting,
    handleDeleteClick,
    handleDeleteConfirm,
    handleDeleteCancel,
  }
}

export default useEditFlashcardsController
