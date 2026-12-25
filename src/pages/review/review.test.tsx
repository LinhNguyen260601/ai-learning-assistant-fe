import { fireEvent, screen, waitFor } from '@testing-library/react'
import { AxiosError } from 'axios'
import { beforeEach, expect, it, vi } from 'vitest'
import type { AxiosResponse } from 'axios'
import type { DueCard } from '@/types'
import Review from '@/pages/review'
import { flashcardsService } from '@/services'
import { makeFlashcardSet } from '@/test/fixtures'
import { renderWithProviders } from '@/test/render'

const getDueCards = vi.spyOn(flashcardsService, 'getDueCards')
const review = vi.spyOn(flashcardsService, 'reviewFlashcard')

const cards: Array<DueCard> = makeFlashcardSet(2).cards.map((card) => ({
  ...card,
  documentId: 'd1',
  documentTitle: 'Biology',
}))

const notFound = new AxiosError('gone', undefined, undefined, undefined, {
  status: 404,
} as AxiosResponse)

const rate = async (position: string, rating: string) => {
  await screen.findByRole('group', { name: position })
  fireEvent.click(screen.getByRole('button', { name: 'Show answer' }))
  fireEvent.click(await screen.findByRole('button', { name: rating }))
}

beforeEach(() => {
  review.mockResolvedValue(undefined)
  getDueCards.mockResolvedValue({ cards, total: 2 })
})

it('brings a forgotten card back before the session ends', async () => {
  renderWithProviders(<Review />)
  await rate('Card 1 of 2', 'Forgot')
  await rate('Card 2 of 3', 'Good')
  await rate('Card 3 of 3', 'Good')
  expect(await screen.findByText('All done for today')).toBeTruthy()
  expect(review.mock.calls.map(([payload]) => payload)).toEqual([
    { cardId: 'c1', rating: 'again' },
    { cardId: 'c2', rating: 'good' },
    { cardId: 'c1', rating: 'good' },
  ])
})

it('repeats a card whose rating was not saved', async () => {
  review.mockRejectedValueOnce(new Error('down'))
  renderWithProviders(<Review />)
  await rate('Card 1 of 2', 'Good')
  expect(await screen.findByRole('group', { name: 'Card 2 of 3' })).toBeTruthy()
})

it.each(['Good', 'Forgot'])(
  'does not repeat a deleted card rated %s',
  async (rating) => {
    review.mockRejectedValueOnce(notFound)
    renderWithProviders(<Review />)
    await rate('Card 1 of 2', rating)
    await rate('Card 2 of 2', 'Good')
    expect(await screen.findByText('All done for today')).toBeTruthy()
  },
)

it('shows the next question when the card on the screen turns out to be deleted', async () => {
  let fail = (_error: Error) => {}
  review.mockReturnValueOnce(new Promise((_, reject) => (fail = reject)))
  review.mockRejectedValueOnce(new Error('down'))
  renderWithProviders(<Review />)
  await rate('Card 1 of 2', 'Forgot')
  await rate('Card 2 of 3', 'Good')
  await screen.findByRole('group', { name: 'Card 3 of 4' })
  fireEvent.click(screen.getByRole('button', { name: 'Show answer' }))

  fail(notFound)
  expect(await screen.findByRole('group', { name: 'Card 3 of 3' })).toBeTruthy()
  expect(screen.getByText('Question 2')).toBeTruthy()
  expect(screen.getByTestId('flashcard-front').hasAttribute('inert')).toBe(
    false,
  )
})

it('loads the next cards when more are due', async () => {
  getDueCards.mockResolvedValueOnce({ cards: cards.slice(0, 1), total: 2 })
  renderWithProviders(<Review />)
  await rate('Card 1 of 1', 'Easy')
  await screen.findByText('Session finished')
  getDueCards.mockResolvedValue({ cards: cards.slice(1), total: 1 })
  await waitFor(() =>
    expect(
      screen.getByRole('button', { name: 'Keep going' }).className,
    ).not.toContain('loading'),
  )
  fireEvent.click(screen.getByRole('button', { name: 'Keep going' }))
  expect(await screen.findByText('Question 2')).toBeTruthy()
})

it('says when nothing is due', async () => {
  getDueCards.mockResolvedValue({ cards: [], total: 0 })
  renderWithProviders(<Review />)
  expect(await screen.findByText('Nothing to review today')).toBeTruthy()
})
