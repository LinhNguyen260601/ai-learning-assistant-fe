import { Button, Modal } from 'antd'
import Markdown from '@/components/Markdown'

interface SummaryModalProps {
  open: boolean
  summary: string
  onCancel: () => void
}

const SummaryModal = ({ open, onCancel, summary }: SummaryModalProps) => (
  <Modal
    title="Summary"
    open={open}
    onCancel={onCancel}
    footer={<Button onClick={onCancel}>Close</Button>}
    width={760}
  >
    <Markdown className="max-h-[65dvh] overflow-y-auto">{summary}</Markdown>
  </Modal>
)

export default SummaryModal
