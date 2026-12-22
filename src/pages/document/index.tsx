import { useQuery } from '@tanstack/react-query'
import { useSearch } from '@tanstack/react-router'
import { Button, Empty, Typography } from 'antd'
import { Plus } from 'lucide-react'
import type { DocumentsResponse } from '@/pages/document/core'
import { QUERY_KEY } from '@/constants'
import { useToggle } from '@/hooks'
import {
  DocumentCard,
  DocumentCardSkeleton,
  UploadDocumentModal,
} from '@/pages/document/components'
import { documentsService } from '@/services'

const { Title, Text } = Typography

const Document = () => {
  const {
    data: documentsResponse,
    isLoading: isLoadingDocumentsResponse,
    isRefetching: isRefetchingDocumentsResponse,
  } = useQuery<DocumentsResponse>({
    queryKey: [QUERY_KEY.DOCUMENTS],
    queryFn: documentsService.getDocuments,
    // Also refetch after an upload made from the dashboard
    refetchOnMount: (query) =>
      !query.state.data || query.state.isInvalidated,
  })

  const { documentId } = useSearch({ from: '/_authenticated/documents' })
  const documents = documentsResponse?.documents || []

  const { value: isUploadModalOpen, open, close } = useToggle(false)

  const handleCloseUploadModal = () => {
    close()
  }

  if (isLoadingDocumentsResponse || isRefetchingDocumentsResponse) {
    return <DocumentCardSkeleton />
  }

  return (
    <main className="p-6">
      <header className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <article>
          <Title
            level={1}
            className="mb-2! text-2xl! font-bold! text-gray-900!"
          >
            My Documents
          </Title>
          <Text className="text-base text-gray-500">
            Manage and organize your learning materials.
          </Text>
        </article>
        <Button
          type="primary"
          size="large"
          icon={<Plus size={20} />}
          onClick={open}
        >
          Upload Document
        </Button>
      </header>

      {documents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
          {documents.map((document) => (
            <DocumentCard key={document._id} document={document} />
          ))}
        </div>
      ) : (
        <Empty
          description="No documents yet"
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        />
      )}

      <UploadDocumentModal
        open={isUploadModalOpen}
        onCancel={handleCloseUploadModal}
        documentId={documentId}
      />
    </main>
  )
}

export default Document
