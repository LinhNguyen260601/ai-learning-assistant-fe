import { useQuery } from '@tanstack/react-query'
import { useSearch } from '@tanstack/react-router'
import { Button } from 'antd'
import { Plus } from 'lucide-react'
import type { DocumentsResponse } from '@/pages/document/core'
import { StateMessage } from '@/components'
import { QUERY_KEY } from '@/constants'
import { useToggle } from '@/hooks'
import {
  DocumentCard,
  DocumentCardSkeleton,
  ReadyAnnouncer,
  UploadDocumentModal,
} from '@/pages/document/components'
import { getStatusPollInterval } from '@/pages/document/core'
import { documentsService } from '@/services'

const Documents = () => {
  const search: { documentId?: string } = useSearch({
    from: '/_authenticated/documents',
  })
  const { value: isUploadModalOpen, open, close } = useToggle(false)

  const { data, isPending, refetch } = useQuery<DocumentsResponse>({
    queryKey: [QUERY_KEY.DOCUMENTS],
    queryFn: documentsService.getDocuments,
    // Also refetch after an upload made from the dashboard
    refetchOnMount: (query) => !query.state.data || query.state.isInvalidated,
    refetchInterval: ({ state }) =>
      getStatusPollInterval(state.data?.documents ?? []),
  })

  if (isPending) return <DocumentCardSkeleton />

  const uploadButton = (
    <Button type="primary" icon={<Plus size={18} />} onClick={open}>
      Upload document
    </Button>
  )

  return (
    <main className="mx-auto max-w-6xl p-4 sm:p-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-page-title">Documents</h1>
        {uploadButton}
      </header>
      <ReadyAnnouncer documents={data?.documents ?? []} />

      {!data && (
        <StateMessage
          title="Your documents did not load"
          description="Check your connection, then try again."
          action={<Button onClick={() => refetch()}>Try again</Button>}
        />
      )}

      {data?.documents.length === 0 && (
        <StateMessage
          robot
          title="No documents yet"
          description="Upload a PDF to read it, ask questions about it, and make flashcards and quizzes from it."
          action={uploadButton}
        />
      )}

      {!!data?.documents.length && (
        <ul className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.documents.map((document) => (
            <DocumentCard key={document._id} document={document} />
          ))}
        </ul>
      )}

      <UploadDocumentModal
        open={isUploadModalOpen}
        onCancel={close}
        documentId={search.documentId}
      />
    </main>
  )
}

export default Documents
