import { createFileRoute } from '@tanstack/react-router'
import DocumentDetailsSkeleton from '@/pages/document/components/DocumentDetailsSkeleton'
import DocumentDetails from '@/pages/document/document-details'

export const Route = createFileRoute('/_authenticated/documents/$id')({
  component: DocumentDetails,
  pendingComponent: DocumentDetailsSkeleton,
})
