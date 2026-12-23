import { Button, Modal } from 'antd'
import Markdown from '@/components/Markdown'

interface ExplainConceptModalProps {
  open: boolean
  concept: string
  explanation: string
  onCancel: () => void
}

const ExplainConceptModal = ({
  open,
  onCancel,
  concept,
  explanation,
}: ExplainConceptModalProps) => (
  <Modal
    title={`Explanation of "${concept}"`}
    open={open}
    onCancel={onCancel}
    footer={<Button onClick={onCancel}>Close</Button>}
    width={760}
  >
    <Markdown className="max-h-[65dvh] overflow-y-auto">{explanation}</Markdown>
  </Modal>
)

export default ExplainConceptModal
