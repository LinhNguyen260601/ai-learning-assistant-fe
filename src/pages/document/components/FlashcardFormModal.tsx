import { Form, Input, Modal, Radio } from 'antd'
import { useId } from 'react'
import type { FlashcardCard, FlashcardInput } from '@/types'
import {
  ANSWER_MAX,
  ANSWER_RULES,
  DIFFICULTY_OPTIONS,
  QUESTION_MAX,
  QUESTION_RULES,
  getCardFormValues,
} from '@/pages/document/core'

interface FlashcardFormModalProps {
  open: boolean
  /** The card to edit. Without one, the dialog adds a new card */
  card?: FlashcardCard
  isSaving: boolean
  onSave: (card: FlashcardInput) => void
  onCancel: () => void
  afterClose?: () => void
}

const FlashcardFormModal = ({
  open,
  card,
  isSaving,
  onSave,
  onCancel,
  afterClose,
}: FlashcardFormModalProps) => {
  const formId = useId()

  return (
    <Modal
      centered
      // Every opening starts from the card, not from what was typed before
      destroyOnHidden
      title={card ? 'Edit card' : 'Add card'}
      open={open}
      okText={card ? 'Save card' : 'Add card'}
      okButtonProps={{ htmlType: 'submit', form: formId }}
      confirmLoading={isSaving}
      cancelButtonProps={{ disabled: isSaving }}
      onCancel={onCancel}
      afterClose={afterClose}
    >
      <Form<FlashcardInput>
        id={formId}
        layout="vertical"
        requiredMark={false}
        initialValues={getCardFormValues(card)}
        onFinish={onSave}
      >
        <Form.Item label="Question" name="question" rules={QUESTION_RULES}>
          <Input.TextArea
            autoFocus
            autoSize={{ minRows: 2, maxRows: 4 }}
            count={{ show: true, max: QUESTION_MAX }}
          />
        </Form.Item>
        <Form.Item label="Answer" name="answer" rules={ANSWER_RULES}>
          <Input.TextArea
            autoSize={{ minRows: 5, maxRows: 10 }}
            count={{ show: true, max: ANSWER_MAX }}
          />
        </Form.Item>
        <Form.Item label="Difficulty" name="difficulty">
          <Radio.Group block optionType="button" options={DIFFICULTY_OPTIONS} />
        </Form.Item>
      </Form>
    </Modal>
  )
}

export default FlashcardFormModal
