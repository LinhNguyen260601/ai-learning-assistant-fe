import { fireEvent, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { QuizResultsResponse } from '@/pages/quizzes/core'
import QuizCard from '@/pages/document/components/Quiz'
import Quizzes from '@/pages/document/components/Quizzes'
import {
  QuestionNumber,
  QuizTakingErrorComponent,
} from '@/pages/quizzes/components'
import QuestionResultCard from '@/pages/quizzes/components/QuizResultCard'
import { getScoreData } from '@/pages/quizzes/core'
import QuizTaking from '@/pages/quizzes/QuizTaking'
import { aiService, quizService } from '@/services'
import { makeQuizDetail } from '@/test/fixtures'
import { renderWithProviders } from '@/test/render'

const result: QuizResultsResponse['results'][number] = {
  questionIndex: 0,
  question: 'Which part stores DNA?',
  options: ['A', 'B', 'C'],
  correctAnswer: 'A',
  selectedAnswer: 'B',
  isCorrect: false,
  explanation: 'The nucleus stores DNA.',
}

describe('results', () => {
  it('names each result in words', async () => {
    renderWithProviders(<QuestionResultCard result={result} />)
    expect(await screen.findByText('Incorrect')).toBeTruthy()
    expect(screen.getByText('Correct answer')).toBeTruthy()
    expect(screen.getByText('Your answer')).toBeTruthy()
  })

  it('says when a question was not answered', async () => {
    renderWithProviders(
      <QuestionResultCard
        result={{ ...result, selectedAnswer: undefined, isCorrect: undefined }}
      />,
    )
    expect(await screen.findByText('Not answered')).toBeTruthy()
    expect(screen.queryByText('Your answer')).toBeNull()
  })

  it('counts correct answers', () => {
    expect(
      getScoreData({
        quiz: {
          id: 'q1',
          title: 'Cells',
          document: { id: 'd1', title: 'Biology' },
          score: 33.3,
          totalQuestions: 3,
          completedAt: '2026-12-22T00:00:00Z',
        },
        results: [
          result,
          { ...result, isCorrect: true },
          { ...result, isCorrect: undefined },
        ],
      }),
    ).toEqual({ percentage: 33, total: 3, correct: 1 })
  })
})

describe('taking a quiz', () => {
  it('names question buttons and marks the current one', async () => {
    renderWithProviders(
      <QuestionNumber
        questions={makeQuizDetail().questions}
        selectedAnswers={{ 0: 'A' }}
        currentQuestionIndex={1}
        onQuestionNumberClick={() => vi.fn()}
      />,
    )
    const current = await screen.findByRole('button', { name: 'Question 2' })
    expect(current.getAttribute('aria-current')).toBe('step')
    expect(
      screen.getByRole('button', { name: 'Question 1, answered' }),
    ).toBeTruthy()
  })

  it('answers every question and submits', async () => {
    vi.spyOn(quizService, 'getQuiz').mockResolvedValue(makeQuizDetail())
    const submit = vi
      .spyOn(quizService, 'submitQuiz')
      .mockReturnValue(new Promise(() => {}))
    renderWithProviders(<QuizTaking />, {
      path: '/_authenticated/quizzes/$id',
      initialEntry: '/quizzes/q1',
    })
    for (const action of ['Next', 'Next', 'Submit quiz']) {
      fireEvent.click(await screen.findByRole('radio', { name: 'B' }))
      fireEvent.click(screen.getByRole('button', { name: action }))
    }
    await waitFor(() => expect(submit).toHaveBeenCalledTimes(1))
    expect(submit).toHaveBeenCalledWith('q1', [
      { questionIndex: 0, selectedAnswer: 'B' },
      { questionIndex: 1, selectedAnswer: 'B' },
      { questionIndex: 2, selectedAnswer: 'B' },
    ])
  })

  it('leads to the documents list when a quiz cannot load', async () => {
    renderWithProviders(<QuizTakingErrorComponent documentId="" />)
    const link = await screen.findByRole('link', { name: 'Back to documents' })
    expect(link.getAttribute('href')).toBe('/documents')
  })
})

describe('quiz list', () => {
  it('shows a score only after a quiz is completed', async () => {
    renderWithProviders(
      <ul>
        <QuizCard quiz={makeQuizDetail({ completedAt: null, score: 0 })} />
      </ul>,
    )
    expect(await screen.findByRole('link', { name: 'Start quiz' })).toBeTruthy()
    expect(screen.queryByText(/score/i)).toBeNull()
  })

  it('links a completed quiz to its results', async () => {
    renderWithProviders(
      <ul>
        <QuizCard quiz={makeQuizDetail()} />
      </ul>,
    )
    const link = await screen.findByRole('link', { name: 'View results' })
    expect(link.getAttribute('href')).toBe('/quizzes/q1/results')
    expect(screen.getByText('Score: 70%')).toBeTruthy()
    const again = screen.getByRole('link', { name: 'Take again' })
    expect(again.getAttribute('href')).toBe('/quizzes/q1')
  })

  it('does not generate a quiz from an incomplete form', async () => {
    vi.spyOn(quizService, 'getQuizzesByDocumentId').mockResolvedValue([])
    const generate = vi.spyOn(aiService, 'generateQuiz')
    renderWithProviders(<Quizzes />, {
      path: '/_authenticated/documents/$id',
      initialEntry: '/documents/d1',
    })
    fireEvent.click(
      await screen.findByRole('button', { name: 'Generate quiz' }),
    )
    fireEvent.click(await screen.findByRole('button', { name: 'Generate' }))
    expect(await screen.findByText('Please enter a title')).toBeTruthy()
    expect(generate).not.toHaveBeenCalled()
  })
})
