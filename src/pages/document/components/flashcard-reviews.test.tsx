import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import FlashCardReviews from '@/pages/document/components/FlashCardReviews'
import { makeFlashcardSet } from '@/test/fixtures'

const set = makeFlashcardSet()
const handlers = {
  onFlip: vi.fn(),
  onNext: vi.fn(),
  onPrevious: vi.fn(),
  onBackToSets: vi.fn(),
  onRate: vi.fn(),
  onEdit: vi.fn(),
  onToggleStar: vi.fn((event: React.MouseEvent) => event.stopPropagation()),
}

const reviews = (currentIndex: number, isFlipped: boolean) => (
  <FlashCardReviews
    {...handlers}
    isFlipped={isFlipped}
    currentIndex={currentIndex}
    totalCards={set.cards.length}
    currentCard={set.cards[currentIndex]}
  />
)

const getCard = (position = 2) =>
  screen.getByRole('group', { name: `Flashcard ${position} of 3` })

let rerender: ReturnType<typeof render>['rerender']
beforeEach(() => {
  rerender = render(reviews(1, false)).rerender
})

it('flips with Space and moves with the arrow keys', () => {
  fireEvent.keyDown(getCard(), { key: ' ' })
  fireEvent.keyDown(getCard(), { key: 'ArrowRight' })
  fireEvent.keyDown(getCard(), { key: 'ArrowLeft' })
  expect(handlers.onFlip).toHaveBeenCalledTimes(1)
  expect(handlers.onNext).toHaveBeenCalledTimes(1)
  expect(handlers.onPrevious).toHaveBeenCalledTimes(1)
})

it('leaves Space to a focused button', () => {
  fireEvent.keyDown(screen.getAllByRole('button', { name: 'Star card' })[0], {
    key: ' ',
  })
  expect(handlers.onFlip).not.toHaveBeenCalled()
})

it('ignores keys pressed outside the card', () => {
  fireEvent.keyDown(document.body, { key: 'ArrowRight' })
  expect(handlers.onNext).not.toHaveBeenCalled()
})

it('flips once when the button on the card is clicked', () => {
  fireEvent.click(screen.getByRole('button', { name: 'Show answer' }))
  expect(handlers.onFlip).toHaveBeenCalledTimes(1)
})

it('rates with the number keys, only once the answer is shown', () => {
  fireEvent.keyDown(getCard(), { key: '3' })
  expect(handlers.onRate).not.toHaveBeenCalled()
  rerender(reviews(1, true))
  fireEvent.keyDown(getCard(), { key: '3' })
  expect(handlers.onRate).toHaveBeenCalledWith('good')
})

it('stars without flipping', () => {
  fireEvent.click(screen.getAllByRole('button', { name: 'Star card' })[0])
  expect(handlers.onToggleStar).toHaveBeenCalledTimes(1)
  expect(handlers.onFlip).not.toHaveBeenCalled()
})

it('edits without flipping', () => {
  fireEvent.click(screen.getByRole('button', { name: 'Edit card' }))
  expect(handlers.onEdit).toHaveBeenCalledTimes(1)
  expect(handlers.onFlip).not.toHaveBeenCalled()
})

it('makes only the visible side reachable', () => {
  const isInert = (side: string) =>
    screen.getByTestId(`flashcard-${side}`).hasAttribute('inert')
  expect([isInert('front'), isInert('back')]).toEqual([false, true])
  rerender(reviews(1, true))
  expect([isInert('front'), isInert('back')]).toEqual([true, false])
})

it('keeps focus on the card when it opens, flips and moves on', () => {
  expect(document.activeElement).toBe(getCard())
  screen.getByRole('button', { name: 'Show answer' }).focus()
  rerender(reviews(1, true))
  expect(document.activeElement).toBe(getCard())
  screen.getByRole('button', { name: 'Next' }).focus()
  rerender(reviews(2, false))
  expect(document.activeElement).toBe(getCard(3))
})
