import { Button, Progress } from 'antd'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
  QuestionCard,
  QuestionNumber,
  QuizTakingErrorComponent,
} from '@/pages/quizzes/components'
import QuizTakingSkeleton from '@/pages/quizzes/components/QuizTakingSkeleton'
import { useQuizTakingController } from '@/pages/quizzes/controllers'

const QuizTaking = () => {
  const {
    quiz,
    isError,
    progress,
    isLoading,
    isSubmitting,
    answeredCount,
    totalQuestions,
    isLastQuestion,
    selectedAnswer,
    currentQuestion,
    selectedAnswers,
    handleNext,
    handleSubmit,
    handlePrevious,
    handleAnswerSelect,
    currentQuestionIndex,
    handleQuestionNumberClick,
  } = useQuizTakingController()

  if (isLoading) return <QuizTakingSkeleton />

  if (isError || !quiz || !currentQuestion)
    return <QuizTakingErrorComponent documentId={quiz?.documentId || ''} />

  return (
    <main className="mx-auto max-w-3xl p-4 sm:p-8">
      <header>
        <h1 className="text-page-title wrap-anywhere">{quiz.title}</h1>
        <div className="mt-4 flex justify-between gap-4 text-small">
          <span className="font-semibold">
            Question {currentQuestionIndex + 1} of {totalQuestions}
          </span>
          <span className="text-muted">{answeredCount} answered</span>
        </div>
        <Progress
          percent={Number(progress)}
          showInfo={false}
          aria-label="Quiz progress"
        />
      </header>

      <div className="mt-6">
        <QuestionCard
          selectedAnswer={selectedAnswer}
          currentQuestion={currentQuestion}
          onAnswerSelect={handleAnswerSelect}
        />
      </div>

      <div className="mt-8 flex items-center justify-between gap-4">
        <Button
          icon={<ChevronLeft size={18} />}
          onClick={handlePrevious}
          disabled={currentQuestionIndex === 0}
        >
          Previous
        </Button>
        <Button
          type="primary"
          icon={isLastQuestion ? undefined : <ChevronRight size={18} />}
          iconPlacement="end"
          onClick={isLastQuestion ? handleSubmit : handleNext}
          disabled={!selectedAnswer && !isLastQuestion}
          loading={isSubmitting}
        >
          {isLastQuestion ? 'Submit quiz' : 'Next'}
        </Button>
      </div>

      <nav aria-label="Questions" className="mt-8">
        <QuestionNumber
          questions={quiz.questions}
          selectedAnswers={selectedAnswers}
          currentQuestionIndex={currentQuestionIndex}
          onQuestionNumberClick={handleQuestionNumberClick}
        />
      </nav>
    </main>
  )
}

export default QuizTaking
