import { Button, Form, Modal, Select } from 'antd'
import { Pencil } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import type { Ref } from 'react'
import type { TextAreaRef } from 'antd/es/input/TextArea'
import type { FlashcardInput } from '@/types'
import type { useSaveAnswerController } from '@/pages/document/controllers'
import { SkeletonBlock } from '@/components'
import Markdown from '@/components/Markdown'
import {
  AnswerField,
  DifficultyField,
  QuestionField,
} from '@/pages/document/components/FlashcardFields'
import { isAnswerTooLong, isQuestionTooLong } from '@/pages/document/core'

type Controller = ReturnType<typeof useSaveAnswerController>

/** The answer as it will look on the card. The form passes in the value */
const AnswerPreview = ({ id, value = '' }: { id?: string; value?: string }) => (
  <div
    id={id}
    role="group"
    aria-label="Answer"
    // Lets the arrow keys scroll a long answer
    tabIndex={0}
    className="max-h-60 overflow-y-auto rounded-control bg-primary-soft p-4"
  >
    <Markdown>{value}</Markdown>
  </div>
)

const SaveToField = ({
  hasSets,
  setOptions,
  targetSetId,
  isLoadingSets,
  isSetsError,
  isFetchingSets,
  chooseSet,
  retrySets,
}: Controller) => {
  const id = useId()

  if (isSetsError)
    return (
      <Form.Item label="Save to">
        <div className="flex items-center justify-between gap-3">
          <p role="alert" className="text-danger">
            Your flashcard sets did not load
          </p>
          <Button onClick={retrySets} loading={isFetchingSets}>
            Try again
          </Button>
        </div>
      </Form.Item>
    )

  if (isLoadingSets)
    return (
      <Form.Item label="Save to">
        <SkeletonBlock className="h-10" />
      </Form.Item>
    )

  if (!hasSets) return null

  return (
    <Form.Item label="Save to" htmlFor={id}>
      <Select
        id={id}
        value={targetSetId}
        options={setOptions}
        onChange={chooseSet}
      />
    </Form.Item>
  )
}

interface SaveAnswerFormProps {
  id: string
  card: FlashcardInput
  questionRef: Ref<TextAreaRef>
  controller: Controller
}

const SaveAnswerForm = ({
  id,
  card,
  questionRef,
  controller,
}: SaveAnswerFormProps) => {
  const [form] = Form.useForm<FlashcardInput>()
  const [isEditingAnswer, setIsEditingAnswer] = useState(isAnswerTooLong(card))

  // Other mistakes wait until saving, but this text was not typed here
  useEffect(() => {
    const tooLong: Array<keyof FlashcardInput> = []
    if (isQuestionTooLong(card)) tooLong.push('question')
    if (isAnswerTooLong(card)) tooLong.push('answer')
    // The fields show the errors
    if (tooLong.length > 0) form.validateFields(tooLong).catch(() => {})
  }, [form, card])

  return (
    <Form
      id={id}
      form={form}
      layout="vertical"
      requiredMark={false}
      initialValues={card}
      onFinish={controller.handleSave}
    >
      <QuestionField ref={questionRef} />
      {isEditingAnswer ? (
        <AnswerField autoFocus />
      ) : (
        <div className="relative">
          <Button
            type="link"
            size="small"
            icon={<Pencil size={16} />}
            className="absolute top-0 right-0 z-10 px-0"
            onClick={() => setIsEditingAnswer(true)}
          >
            Edit answer
          </Button>
          <Form.Item label="Answer" name="answer">
            <AnswerPreview />
          </Form.Item>
        </div>
      )}
      <DifficultyField />
      <SaveToField {...controller} />
    </Form>
  )
}

const SaveAnswerModal = ({ controller }: { controller: Controller }) => {
  const { isOpen, initialCard, isSaving, canSave, handleCancel } = controller
  const formId = useId()
  const questionRef = useRef<TextAreaRef>(null)

  return (
    <Modal
      centered
      // Every opening starts from the answer, not from what was typed before
      destroyOnHidden
      // A click beside the dialog would lose the edited text
      maskClosable={false}
      title="Save as flashcard"
      open={isOpen}
      okText="Save card"
      okButtonProps={{ htmlType: 'submit', form: formId, disabled: !canSave }}
      confirmLoading={isSaving}
      cancelButtonProps={{ disabled: isSaving }}
      onCancel={handleCancel}
      // The dialog takes the focus when it opens, so autoFocus does not work
      afterOpenChange={(isShown) => {
        // Someone fast can already be in a field by the time it is open
        const isInForm = document.activeElement?.closest('form')
        if (isShown && !isInForm) questionRef.current?.focus()
      }}
    >
      {initialCard && (
        <SaveAnswerForm
          id={formId}
          card={initialCard}
          questionRef={questionRef}
          controller={controller}
        />
      )}
    </Modal>
  )
}

export default SaveAnswerModal
