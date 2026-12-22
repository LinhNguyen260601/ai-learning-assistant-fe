import type { QuizResultsResponse } from '@/pages/quizzes/core/types'

/**
 * Compiles the selected answers into an array of objects with the question index and selected answer
 * @param selectedAnswers - The selected answers
 * @returns An array of objects with the question index and selected answer
 */
export const compileAnswersIntoPayload = (
  selectedAnswers: Record<number, string>,
): Array<{ questionIndex: number; selectedAnswer: string }> =>
  Object.entries(selectedAnswers).map(([index, answer]) => ({
    questionIndex: parseInt(index, 10),
    selectedAnswer: answer,
  }))

/**
 * Gets the score data from the results data
 * @param resultsData - The results data
 * @returns The score data
 */
export const getScoreData = ({ quiz, results }: QuizResultsResponse) => ({
  percentage: Math.round(quiz.score),
  total: quiz.totalQuestions,
  correct: results.filter(({ isCorrect }) => isCorrect).length,
})
