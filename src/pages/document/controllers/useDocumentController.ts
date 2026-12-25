import { useQuery } from '@tanstack/react-query'
import type { Document } from '@/types'
import { QUERY_KEY } from '@/constants'
import { getStatusPollInterval } from '@/pages/document/core'
import { documentsService } from '@/services'
import { isNotFoundError } from '@/utils'

const useDocumentController = (id: string) => {
  const { data, error, isPending } = useQuery<Document>({
    queryKey: [QUERY_KEY.DOCUMENT, id],
    queryFn: () => documentsService.getDocument(id),
    refetchInterval: ({ state }) =>
      !isNotFoundError(state.error) &&
      getStatusPollInterval(state.data ? [state.data] : []),
  })

  // After a deletion elsewhere the last answer is still in the cache. Any other
  // error may pass, so the document stays on the page.
  return { document: isNotFoundError(error) ? undefined : data, isPending }
}

export default useDocumentController
