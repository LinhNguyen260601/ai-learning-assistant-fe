import type { StatusNotice } from '@/pages/document/core'
import { StateMessage } from '@/components'
import RetryButton from '@/pages/document/components/RetryButton'
import StatusIcon from '@/pages/document/components/StatusIcon'

interface DocumentNotReadyProps {
  documentId: string
  notice: StatusNotice
}

const getTabPanel = (button: HTMLElement) =>
  button.closest<HTMLElement>('[role="tabpanel"]')

/** Takes the place of a study tool that needs the document's text */
const DocumentNotReady = ({ documentId, notice }: DocumentNotReadyProps) => (
  <div role="status" className="flex min-h-full items-center">
    <StateMessage
      icon={<StatusIcon isProcessing={notice.isProcessing} size={32} />}
      title={notice.title}
      description={notice.description}
      action={
        notice.canRetry && (
          <RetryButton
            type="primary"
            documentId={documentId}
            getNextFocus={getTabPanel}
          />
        )
      }
    />
  </div>
)

export default DocumentNotReady
