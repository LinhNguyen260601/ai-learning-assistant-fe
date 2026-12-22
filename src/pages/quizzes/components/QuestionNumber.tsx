import type { QuizQuestion } from '@/types'
import { cn } from '@/utils'

interface QuestionNumberProps {
  questions: Array<QuizQuestion>
  selectedAnswers: Record<number, string>
  currentQuestionIndex: number
  onQuestionNumberClick: (index: number) => () => void
}

const QuestionNumber = ({
  questions,
  selectedAnswers,
  currentQuestionIndex,
  onQuestionNumberClick,
}: QuestionNumberProps) => (
  <ol className="flex flex-wrap justify-center gap-2">
    {questions.map((_, index) => {
      const isAnswered = !!selectedAnswers[index]
      const isCurrent = index === currentQuestionIndex
      // Questions open in order: every earlier one needs an answer first
      const isReachable = questions
        .slice(0, index)
        .every((__, previous) => !!selectedAnswers[previous])

      return (
        <li key={index}>
          <button
            type="button"
            onClick={onQuestionNumberClick(index)}
            disabled={!isAnswered && !isReachable}
            aria-label={`Question ${index + 1}${isAnswered ? ', answered' : ''}`}
            aria-current={isCurrent ? 'step' : undefined}
            className={cn(
              'size-10 cursor-pointer rounded-control border border-line bg-white font-semibold tabular-nums disabled:cursor-not-allowed disabled:border-transparent disabled:bg-transparent disabled:font-normal disabled:text-muted',
              isAnswered && 'border-primary-soft bg-primary-soft text-primary',
              isCurrent && 'border-primary bg-primary text-white',
            )}
          >
            {index + 1}
          </button>
        </li>
      )
    })}
  </ol>
)

export default QuestionNumber
