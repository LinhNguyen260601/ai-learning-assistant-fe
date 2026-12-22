import { Check, Minus, X } from 'lucide-react'
import type { QuizResultsResponse } from '@/pages/quizzes/core'
import { cn } from '@/utils'

interface QuestionResultCardProps {
  result: QuizResultsResponse['results'][number]
}

const getOutcome = ({
  isCorrect,
  selectedAnswer,
}: QuestionResultCardProps['result']) => {
  if (!selectedAnswer) {
    return { label: 'Not answered', icon: Minus, className: 'text-muted' }
  }
  return isCorrect
    ? { label: 'Correct', icon: Check, className: 'text-primary' }
    : { label: 'Incorrect', icon: X, className: 'text-danger' }
}

const QuestionResultCard = ({ result }: QuestionResultCardProps) => {
  const outcome = getOutcome(result)
  const OutcomeIcon = outcome.icon

  return (
    <article className="rounded-control border border-line bg-white p-5 sm:p-6">
      <div className="flex items-center justify-between gap-4 text-small">
        <span className="text-muted">Question {result.questionIndex + 1}</span>
        <span
          className={cn(
            'flex items-center gap-1.5 font-semibold',
            outcome.className,
          )}
        >
          <OutcomeIcon size={18} aria-hidden="true" />
          {outcome.label}
        </span>
      </div>

      <h3 className="mt-2 text-item wrap-anywhere">{result.question}</h3>

      <ul className="mt-4 flex flex-col gap-2">
        {result.options.map((option, index) => {
          const isCorrectAnswer = option === result.correctAnswer
          const isWrongChoice =
            option === result.selectedAnswer && !isCorrectAnswer

          return (
            <li
              key={index}
              className={cn(
                'flex flex-wrap items-center gap-x-4 gap-y-1 rounded-control border border-line px-4 py-3 wrap-anywhere',
                isCorrectAnswer && 'border-primary-soft bg-primary-soft',
                isWrongChoice && 'border-danger',
              )}
            >
              <span className="min-w-0 flex-1 basis-48">{option}</span>
              {isCorrectAnswer && (
                <span className="flex items-center gap-1.5 text-small font-semibold text-primary">
                  <Check size={16} aria-hidden="true" />
                  <span>Correct answer</span>
                </span>
              )}
              {isWrongChoice && (
                <span className="flex items-center gap-1.5 text-small font-semibold text-danger">
                  <X size={16} aria-hidden="true" />
                  <span>Your answer</span>
                </span>
              )}
            </li>
          )
        })}
      </ul>

      {result.explanation && (
        <div className="mt-4 border-t border-line pt-4">
          <h4 className="font-semibold">Why</h4>
          <p className="mt-1 text-muted wrap-anywhere">{result.explanation}</p>
        </div>
      )}
    </article>
  )
}

export default QuestionResultCard
