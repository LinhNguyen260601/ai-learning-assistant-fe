import { Button } from 'antd'
import type { StatusNotice } from '@/pages/document/core'
import { StateMessage } from '@/components'
import StatusIcon from '@/pages/document/components/StatusIcon'
import { useRetryDocumentController } from '@/pages/document/controllers'

interface DocumentNotReadyProps {
  documentId: string
  notice: StatusNotice
}

/** Takes the place of a study tool that needs the document's text */
const DocumentNotReady = ({ documentId, notice }: DocumentNotReadyProps) => {
  const { isRetrying, handleRetry } = useRetryDocumentController(documentId)

  return (
    <div role="status" className="flex min-h-full items-center">
      <StateMessage
        icon={<StatusIcon isProcessing={notice.isProcessing} size={32} />}
        title={notice.title}
        description={notice.description}
        action={
          notice.canRetry && (
            <Button type="primary" loading={isRetrying} onClick={handleRetry}>
              Try again
            </Button>
          )
        }
      />
    </div>
  )
}

export default DocumentNotReady
