import isNil from 'lodash/isNil'
import isEmpty from 'lodash/isEmpty'
import type { Rule } from 'antd/es/form'

export const MAX_DOCUMENT_TITLE_LENGTH = 100
export const MAX_DOCUMENT_FILE_SIZE = 10 * 1024 * 1024 // 10MB

export const DOCUMENT_TITLE_RULES: Array<Rule> = [
  { required: true, message: 'Please enter a document title' },
  {
    max: MAX_DOCUMENT_TITLE_LENGTH,
    message: `Title must be less than ${MAX_DOCUMENT_TITLE_LENGTH} characters`,
  },
]

export const DOCUMENT_FILE_RULES: Array<Rule> = [
  { required: true, message: 'Please upload a PDF file' },
  {
    validator: (_, fileList) => {
      const file = fileList?.[0]
      if (file) {
        const maxSize = MAX_DOCUMENT_FILE_SIZE
        if (file.size > maxSize) {
          return Promise.reject(new Error('File size must be less than 10MB'))
        }

        if (file.type !== 'application/pdf') {
          return Promise.reject(new Error('Only PDF files are allowed'))
        }
      }
      return Promise.resolve()
    },
  },
]

export const QUIZ_TITLE_RULES: Array<Rule> = [
  { required: true, message: 'Please enter a title' },
  {
    max: MAX_DOCUMENT_TITLE_LENGTH,
    message: `Title must be less than ${MAX_DOCUMENT_TITLE_LENGTH} characters`,
  },
]

export const QUIZ_NUM_QUESTIONS_RULES: Array<Rule> = [
  { required: true, message: 'Please enter a number of questions' },
  {
    validator: (_, value) => {
      if (isNil(value) || isEmpty(value)) {
        return Promise.resolve()
      }

      const numValue = Number(value)
      if (isNaN(numValue) || numValue < 1) {
        return Promise.reject(
          new Error('Number of questions must be at least 1'),
        )
      }

      return Promise.resolve()
    },
  },
]

export const CHAT_STARTERS = [
  'What are the main ideas in this document?',
  'Explain the hardest part in simple terms',
  'What should I remember for a test?',
]
