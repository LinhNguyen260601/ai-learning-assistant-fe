import type { StatusNotice } from '@/pages/document/core'
import type { Document } from '@/types'
import RetryButton from '@/pages/document/components/RetryButton'
import StatusIcon from '@/pages/document/components/StatusIcon'
import { cn } from '@/utils'

interface DocumentStatusLineProps {
  document: Document
  notice: StatusNotice
}

const getCardLink = (button: HTMLElement) =>
  button.closest('li')?.querySelector('a')

/** Takes the place of the counts on a card whose document is not ready */
const DocumentStatusLine = ({ document, notice }: DocumentStatusLineProps) => (
  <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-5 pt-4 text-small">
    <p
      role="status"
      className={cn(
        'flex items-center gap-1.5',
        !notice.isProcessing && 'text-danger',
      )}
    >
      <StatusIcon isProcessing={notice.isProcessing} size={16} />
      {notice.label}
    </p>
    {notice.canRetry && (
      // Above the link that covers the whole card. The negative margin keeps
      // the row as tall as its text, so it lines up with the cards beside it.
      <RetryButton
        documentId={document._id}
        getNextFocus={getCardLink}
        className="relative z-10 -my-2.5"
        aria-label={`Try again: ${document.title}`}
      />
    )}
  </div>
)

export default DocumentStatusLine
