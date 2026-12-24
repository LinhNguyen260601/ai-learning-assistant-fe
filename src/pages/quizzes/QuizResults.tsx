import { useQuery } from '@tanstack/react-query'
import { useParams } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { LinkButton } from '@/components'
import { QUERY_KEY } from '@/constants'
import { QuizResultsErrorComponent } from '@/pages/quizzes/components'
import QuestionResultCard from '@/pages/quizzes/components/QuizResultCard'
import QuizResultsSkeleton from '@/pages/quizzes/components/QuizResultsSkeleton'
import { getScoreData } from '@/pages/quizzes/core'
import { quizService } from '@/services'

const QuizResults = () => {
  const { id } = useParams({ from: '/_authenticated/quizzes/$id/results' })

  const { data, isPending } = useQuery({
    queryKey: [QUERY_KEY.QUIZ_RESULTS, id],
    queryFn: () => quizService.getQuizResults(id),
  })

  if (isPending) return <QuizResultsSkeleton />
  if (!data) return <QuizResultsErrorComponent documentId="" />

  const { quiz, results } = data
  const { percentage, correct, total } = getScoreData(data)

  return (
    <main className="mx-auto max-w-3xl p-4 sm:p-8">
      <LinkButton
        color="default"
        variant="text"
        to="/documents/$id"
        params={{ id: quiz.document.id }}
        search={{ tab: 'quiz' }}
        icon={<ArrowLeft size={18} />}
        className="-ml-3"
      >
        Back to document
      </LinkButton>

      <h1 className="mt-3 text-page-title wrap-anywhere">
        Results for {quiz.title}
      </h1>

      <p className="mt-6 text-[56px]/16 font-bold text-primary tabular-nums">
        {percentage}%
      </p>
      <p className="mt-2 text-item">
        {correct} of {total} correct
      </p>
      {typeof quiz.previousScore === 'number' && (
        <p className="mt-1 text-muted">Last time: {quiz.previousScore}%</p>
      )}
      <LinkButton
        color="primary"
        variant="outlined"
        to="/quizzes/$id"
        params={{ id }}
        className="mt-4"
      >
        Take again
      </LinkButton>

      <section className="mt-10">
        <h2 className="text-section">Your answers</h2>
        <div className="mt-4 flex flex-col gap-4">
          {results.map((result) => (
            <QuestionResultCard key={result.questionIndex} result={result} />
          ))}
        </div>
      </section>
    </main>
  )
}

export default QuizResults
