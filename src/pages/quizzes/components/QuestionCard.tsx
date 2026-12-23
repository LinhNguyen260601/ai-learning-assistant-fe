import { Radio } from 'antd'
import type { RadioChangeEvent } from 'antd'
import type { QuizQuestion } from '@/types'

interface QuestionCardProps {
  selectedAnswer: string
  currentQuestion: QuizQuestion
  onAnswerSelect: (event: RadioChangeEvent) => void
}

const QuestionCard = ({
  currentQuestion,
  selectedAnswer,
  onAnswerSelect,
}: QuestionCardProps) => (
  <section>
    <h2 className="text-section wrap-anywhere">{currentQuestion.question}</h2>

    <Radio.Group
      value={selectedAnswer}
      aria-label={currentQuestion.question}
      onChange={onAnswerSelect}
      className="mt-6 flex flex-col gap-3"
    >
      {currentQuestion.options.map((option, index) => (
        <Radio
          key={index}
          value={option}
          className="m-0 min-h-14 w-full items-center rounded-control border border-line bg-white px-4 py-3 text-body wrap-anywhere hover:border-primary has-checked:bg-primary-soft has-checked:outline-2 has-checked:-outline-offset-1 has-checked:outline-primary"
        >
          {option}
        </Radio>
      ))}
    </Radio.Group>
  </section>
)

export default QuestionCard
