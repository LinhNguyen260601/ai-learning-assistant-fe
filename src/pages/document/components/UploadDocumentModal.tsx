import { Button, Form, Input, Modal, Upload } from 'antd'
import { Upload as UploadIcon } from 'lucide-react'
import {
  DOCUMENT_FILE_RULES,
  DOCUMENT_TITLE_RULES,
} from '@/pages/document/core'
import { useUploadDocumentModalController } from '@/pages/document/controllers'

const { Dragger } = Upload

interface UploadDocumentModalProps {
  open: boolean
  onCancel: () => void
  /** Fills the form from an existing document */
  documentId?: string
}

const UploadDocumentModal = ({
  open,
  onCancel,
  documentId = '',
}: UploadDocumentModalProps) => {
  const {
    form,
    uploadProps,
    isUploading,
    isPendingDocument,
    handleSubmit,
    handleCancel,
  } = useUploadDocumentModalController(onCancel, documentId)

  const getValueFromEvent = (event: any) => {
    if (Array.isArray(event)) return event
    return event?.fileList
  }

  return (
    <Modal
      centered
      title="Upload document"
      open={open}
      onCancel={handleCancel}
      loading={documentId ? isPendingDocument : false}
      footer={[
        <Button key="cancel" onClick={handleCancel} disabled={isUploading}>
          Cancel
        </Button>,
        <Button
          key="upload"
          type="primary"
          onClick={handleSubmit}
          loading={isUploading}
          disabled={isUploading}
        >
          Upload
        </Button>,
      ]}
      width={600}
    >
      <Form form={form} layout="vertical">
        <Form.Item
          label="Document title"
          name="title"
          rules={DOCUMENT_TITLE_RULES}
        >
          <Input
            placeholder="e.g., React Interview Prep"
            size="large"
            disabled={isUploading}
          />
        </Form.Item>

        <Form.Item
          label="PDF file"
          name="file"
          rules={DOCUMENT_FILE_RULES}
          valuePropName="fileList"
          getValueFromEvent={getValueFromEvent}
        >
          <Dragger {...uploadProps} disabled={isUploading}>
            <div className="py-6">
              <UploadIcon
                size={32}
                className="mx-auto mb-3 text-primary"
                aria-hidden="true"
              />
              <p className="font-semibold">Choose a PDF or drop it here</p>
              <p className="mt-1 text-small text-muted">Up to 10MB</p>
            </div>
          </Dragger>
        </Form.Item>
      </Form>
    </Modal>
  )
}

export default UploadDocumentModal
