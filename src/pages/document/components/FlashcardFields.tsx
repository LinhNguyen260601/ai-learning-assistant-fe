import { Form, Input, Radio } from 'antd'
import type { Ref } from 'react'
import type { TextAreaRef } from 'antd/es/input/TextArea'
import {
  ANSWER_MAX,
  ANSWER_RULES,
  DIFFICULTY_OPTIONS,
  QUESTION_MAX,
  QUESTION_RULES,
} from '@/pages/document/core'

interface QuestionFieldProps {
  ref?: Ref<TextAreaRef>
}

export const QuestionField = ({ ref }: QuestionFieldProps) => (
  <Form.Item label="Question" name="question" rules={QUESTION_RULES}>
    <Input.TextArea
      ref={ref}
      autoSize={{ minRows: 2, maxRows: 4 }}
      count={{ show: true, max: QUESTION_MAX }}
    />
  </Form.Item>
)

interface AnswerFieldProps {
  autoFocus?: boolean
}

export const AnswerField = ({ autoFocus }: AnswerFieldProps) => (
  <Form.Item label="Answer" name="answer" rules={ANSWER_RULES}>
    <Input.TextArea
      autoFocus={autoFocus}
      autoSize={{ minRows: 5, maxRows: 10 }}
      count={{ show: true, max: ANSWER_MAX }}
    />
  </Form.Item>
)

export const DifficultyField = () => (
  <Form.Item label="Difficulty" name="difficulty">
    <Radio.Group block optionType="button" options={DIFFICULTY_OPTIONS} />
  </Form.Item>
)
