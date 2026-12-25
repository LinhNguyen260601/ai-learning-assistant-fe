import { useMutation, useQueryClient } from '@tanstack/react-query'
import { QUERY_KEY } from '@/constants'
import { documentsService } from '@/services'

const useRetryDocumentController = (documentId: string) => {
  const queryClient = useQueryClient()

  const { mutate, isPending: isRetrying } = useMutation({
    mutationFn: documentsService.retryDocument,
    // Also after an error: the document may have changed since it was loaded.
    // Waiting keeps the button busy until the new status shows.
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: [QUERY_KEY.DOCUMENTS] }),
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEY.DOCUMENT, documentId],
        }),
      ]),
  })

  return { isRetrying, handleRetry: () => mutate(documentId) }
}

export default useRetryDocumentController
