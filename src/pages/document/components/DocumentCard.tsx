import { Link } from '@tanstack/react-router'
import { Modal } from 'antd'
import { BookOpen, ClipboardCheck } from 'lucide-react'
import type { Document } from '@/types'
import { MoreMenu } from '@/components'
import DocumentCover from '@/pages/document/components/DocumentCover'
import DocumentStatusLine from '@/pages/document/components/DocumentStatusLine'
import { useDocumentCardController } from '@/pages/document/controllers'
import { getStatusNotice } from '@/pages/document/core'
import { formatFileSize, formatRelativeTime } from '@/utils/format'

const DocumentCard = ({ document }: { document: Document }) => {
  const {
    isDeleting,
    isDeleteModalOpen,
    handleDeleteClick,
    handleDeleteConfirm,
    handleDeleteCancel,
  } = useDocumentCardController(document._id)

  const notice = getStatusNotice(document)
  const flashcardCount = document.flashcardCount || 0
  const quizCount = document.quizCount || 0

  return (
    <li className="relative flex flex-col rounded-control border border-line bg-white p-5 hover:border-primary">
      <div className="flex items-start gap-4">
        <DocumentCover thumbnailUrl={document.thumbnailUrl} />
        <div className="min-w-0 flex-1">
          <h2 className="text-item wrap-anywhere">
            {/* The link covers the whole card; the menu sits above it */}
            <Link
              to="/documents/$id"
              params={{ id: document._id }}
              className="line-clamp-3 text-ink after:absolute after:inset-0 after:rounded-control"
            >
              {document.title}
            </Link>
          </h2>
          <p className="mt-1 text-small text-muted">
            {formatFileSize(document.fileSize)}, uploaded{' '}
            {formatRelativeTime(new Date(document.uploadDate)).toLowerCase()}
          </p>
        </div>
        <div className="relative z-10 -mt-1.5 -mr-2.5 -ml-3">
          <MoreMenu
            label={`More options for ${document.title}`}
            onDelete={handleDeleteClick}
          />
        </div>
      </div>

      {notice ? (
        <DocumentStatusLine document={document} notice={notice} />
      ) : (
        <ul className="mt-auto flex flex-wrap gap-x-5 gap-y-1 pt-4 text-small">
          <li className="flex items-center gap-1.5">
            <BookOpen size={16} className="text-primary" aria-hidden="true" />
            {/* The API counts sets here, not single cards */}
            {flashcardCount}{' '}
            {flashcardCount === 1 ? 'flashcard set' : 'flashcard sets'}
          </li>
          <li className="flex items-center gap-1.5">
            <ClipboardCheck
              size={16}
              className="text-primary"
              aria-hidden="true"
            />
            {quizCount} {quizCount === 1 ? 'quiz' : 'quizzes'}
          </li>
        </ul>
      )}

      <Modal
        centered
        title="Delete document"
        open={isDeleteModalOpen}
        onOk={handleDeleteConfirm}
        onCancel={handleDeleteCancel}
        confirmLoading={isDeleting}
        okText="Delete"
        okButtonProps={{ danger: true }}
      >
        <p>
          Delete <strong>{document.title}</strong>? You cannot undo this.
        </p>
      </Modal>
    </li>
  )
}

export default DocumentCard
