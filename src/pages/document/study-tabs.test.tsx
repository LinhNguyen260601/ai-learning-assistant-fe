import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { QueryClient } from '@tanstack/react-query'
import FlashCard from '@/pages/document/components/FlashCard'
import Quizzes from '@/pages/document/components/Quizzes'
import { aiService, flashcardsService, quizService } from '@/services'
import { makeFlashcardSet, makeQuiz } from '@/test/fixtures'
import { renderWithProviders } from '@/test/render'

const getFlashcardSets = vi.spyOn(flashcardsService, 'getFlashcardSets')
const getQuizzes = vi.spyOn(quizService, 'getQuizzesByDocumentId')
const reviewFlashcard = vi.spyOn(flashcardsService, 'reviewFlashcard')
const getTopicResults = vi.spyOn(quizService, 'getTopicResults')

const route = {
  path: '/_authenticated/documents/$id',
  initialEntry: '/documents/d1',
}

const setsResponse = { flashcardSets: [makeFlashcardSet()], count: 1 }

/** Puts a loaded documents list in the cache, as after visiting that page */
const cacheDocuments = (queryClient: QueryClient) =>
  queryClient.setQueryData(['documents'], { documents: [], count: 0 })

const expectDocumentsOutdated = (queryClient: QueryClient) =>
  waitFor(() =>
    expect(queryClient.getQueryState(['documents'])?.isInvalidated).toBe(true),
  )

const deleteFromMenu = async () => {
  fireEvent.click(await screen.findByRole('button', { name: /^More options/ }))
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }))
  const dialog = await screen.findByRole('dialog')
  fireEvent.click(within(dialog).getByRole('button', { name: 'Delete' }))
}

beforeEach(() => {
  getFlashcardSets.mockResolvedValue(setsResponse as never)
  getQuizzes.mockResolvedValue([makeQuiz()] as never)
  getTopicResults.mockResolvedValue([])
})

describe('flashcards tab', () => {
  it('counts a card as reviewed once it is rated', async () => {
    reviewFlashcard.mockResolvedValue(undefined)
    renderWithProviders(<FlashCard />, route)
    await screen.findByText('1 of 3 reviewed')
    fireEvent.click(screen.getByRole('button', { name: /^Study/ }))
    fireEvent.click(await screen.findByRole('button', { name: /^Next/ }))
    fireEvent.click(await screen.findByRole('button', { name: 'Show answer' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Good' }))
    await waitFor(() =>
      expect(reviewFlashcard.mock.calls[0][0]).toEqual({
        cardId: 'c2',
        rating: 'good',
      }),
    )
    // Moves on to the next card by itself
    expect(await screen.findByText('3 of 3')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'All sets' }))
    expect(await screen.findByText('2 of 3 reviewed')).toBeTruthy()
  })

  it('marks the documents list as old after generating a set', async () => {
    const generate = vi
      .spyOn(aiService, 'generateFlashcards')
      .mockResolvedValue(undefined as never)
    const { queryClient } = renderWithProviders(<FlashCard />, route)
    cacheDocuments(queryClient)
    fireEvent.click(
      await screen.findByRole('button', { name: 'Generate flashcards' }),
    )
    await waitFor(() => expect(generate).toHaveBeenCalled())
    await expectDocumentsOutdated(queryClient)
  })

  it('marks the documents list as old after deleting a set', async () => {
    vi.spyOn(flashcardsService, 'deleteFlashcardSet').mockResolvedValue()
    const { queryClient } = renderWithProviders(<FlashCard />, route)
    cacheDocuments(queryClient)
    await deleteFromMenu()
    await expectDocumentsOutdated(queryClient)
  })

  it('shows no error above sets that already loaded', async () => {
    const { queryClient } = renderWithProviders(<FlashCard />, route)
    await screen.findByText('1 of 3 reviewed')
    getFlashcardSets.mockRejectedValue(new Error('down'))
    await queryClient.invalidateQueries({ queryKey: ['flashcard-sets'] })
    await waitFor(() =>
      expect(queryClient.getQueryState(['flashcard-sets'])?.status).toBe(
        'error',
      ),
    )
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(screen.queryByText('Your flashcards did not load')).toBeNull()
    expect(screen.getByText('1 of 3 reviewed')).toBeTruthy()
  })
})

describe('quizzes tab', () => {
  it('marks the documents list as old after generating a quiz', async () => {
    const generate = vi
      .spyOn(aiService, 'generateQuiz')
      .mockResolvedValue(undefined as never)
    const { queryClient } = renderWithProviders(<Quizzes />, route)
    cacheDocuments(queryClient)
    fireEvent.click(
      await screen.findByRole('button', { name: 'Generate quiz' }),
    )
    const dialog = await screen.findByRole('dialog')
    fireEvent.change(await within(dialog).findByLabelText(/^Title/), {
      target: { value: 'Chapter 3' },
    })
    fireEvent.change(within(dialog).getByLabelText(/^Number of questions/), {
      target: { value: '5' },
    })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Generate' }))
    await waitFor(() => expect(generate).toHaveBeenCalled())
    await expectDocumentsOutdated(queryClient)
  })

  it('makes a quiz about the topics that went badly', async () => {
    getTopicResults.mockResolvedValue([
      { topic: 'Osmosis', correct: 1, total: 4, accuracy: 25 },
      { topic: 'Cells', correct: 4, total: 5, accuracy: 80 },
    ])
    const generate = vi
      .spyOn(aiService, 'generateQuiz')
      .mockResolvedValue(undefined)
    renderWithProviders(<Quizzes />, route)
    expect(await screen.findByText('1 of 4 correct')).toBeTruthy()
    expect(screen.queryByText('4 of 5 correct')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Quiz me on these' }))
    await waitFor(() =>
      expect(generate.mock.calls[0][0]).toEqual({
        documentId: 'd1',
        topics: ['Osmosis'],
        title: 'Practice: Osmosis',
      }),
    )
  })

  it.each([
    [
      'opens the flashcards it made',
      'quiz',
      { tab: 'flashcards', flashcardSetId: 's1' },
    ],
    [
      'stays put when the student moved to another tab',
      'chat',
      { tab: 'chat' },
    ],
  ])('%s', async (_name, tab, expected) => {
    getTopicResults.mockResolvedValue([
      { topic: 'Osmosis', correct: 1, total: 4, accuracy: 25 },
    ])
    const generate = vi
      .spyOn(aiService, 'generateFlashcards')
      .mockResolvedValue(makeFlashcardSet())
    const { router, queryClient } = renderWithProviders(<Quizzes />, {
      ...route,
      initialEntry: `/documents/d1?tab=${tab}`,
    })
    cacheDocuments(queryClient)
    fireEvent.click(
      await screen.findByRole('button', { name: 'Make flashcards' }),
    )
    await waitFor(() =>
      expect(generate.mock.calls[0][0]).toEqual({
        documentId: 'd1',
        topics: ['Osmosis'],
      }),
    )
    await expectDocumentsOutdated(queryClient)
    await waitFor(() => expect(router.state.location.search).toEqual(expected))
  })

  it('marks the documents list as old after deleting a quiz', async () => {
    vi.spyOn(quizService, 'deleteQuiz').mockResolvedValue(undefined as never)
    const { queryClient } = renderWithProviders(<Quizzes />, route)
    cacheDocuments(queryClient)
    await deleteFromMenu()
    await expectDocumentsOutdated(queryClient)
  })

  it('shows no error above quizzes that already loaded', async () => {
    const { queryClient } = renderWithProviders(<Quizzes />, route)
    await screen.findByText('Cells')
    getQuizzes.mockRejectedValue(new Error('down'))
    await queryClient.invalidateQueries({ queryKey: ['quizzes', 'd1'] })
    await waitFor(() =>
      expect(queryClient.getQueryState(['quizzes', 'd1'])?.status).toBe(
        'error',
      ),
    )
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(screen.queryByText('Your quizzes did not load')).toBeNull()
    expect(screen.getByText('Cells')).toBeTruthy()
  })
})
