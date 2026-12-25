import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import type { FlashcardSet } from '@/types'
import FlashCard from '@/pages/document/components/FlashCard'
import { flashcardsService } from '@/services'
import { makeFlashcardSet } from '@/test/fixtures'
import { renderWithProviders } from '@/test/render'

const getSets = vi.spyOn(flashcardsService, 'getFlashcardSets')
const addCard = vi.spyOn(flashcardsService, 'addCard')
const updateCard = vi.spyOn(flashcardsService, 'updateCard')
const deleteCard = vi.spyOn(flashcardsService, 'deleteCard')

const withCards = (cards: FlashcardSet['cards']): FlashcardSet => ({
  ...makeFlashcardSet(),
  cards,
})

const openTab = (set = makeFlashcardSet(), search = '') => {
  getSets.mockResolvedValue({ flashcardSets: [set], count: 1 })
  return renderWithProviders(<FlashCard />, {
    path: '/_authenticated/documents/$id',
    initialEntry: `/documents/d1${search}`,
  })
}

const click = async (name: string) =>
  fireEvent.click(await screen.findByRole('button', { name }))

const openList = async (set?: FlashcardSet) => {
  const result = openTab(set)
  await click('Edit cards')
  await screen.findByRole('heading', { name: 'Edit cards' })
  return result
}

const getDialog = () => screen.findByRole('dialog')
const type = (dialog: HTMLElement, label: string, value: string) =>
  fireEvent.change(within(dialog).getByLabelText(label), { target: { value } })
const getText = (dialog: HTMLElement, label: string) =>
  within(dialog).getByLabelText<HTMLTextAreaElement>(label).value
const press = (dialog: HTMLElement, name: string) =>
  fireEvent.click(within(dialog).getByRole('button', { name }))
const expectClosed = () =>
  waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())

beforeEach(() => {
  vi.clearAllMocks()
})

it('lists the cards of a set and goes back', async () => {
  await openList()
  expect(screen.getByText('3 cards')).toBeTruthy()
  expect(screen.getByText('Question 2')).toBeTruthy()
  expect(screen.getByText('Answer 2')).toBeTruthy()
  await click('All sets')
  expect(await screen.findByRole('button', { name: 'Study' })).toBeTruthy()
})

it('adds one card, even when the button is clicked twice', async () => {
  const set = makeFlashcardSet()
  const card = {
    ...set.cards[0],
    _id: 'c4',
    question: 'New question',
    answer: 'New answer',
  }
  addCard.mockResolvedValue(withCards([...set.cards, card]))
  const { queryClient } = await openList(set)
  queryClient.setQueryData(['dashboard'], {})

  await click('Add card')
  const dialog = await getDialog()
  type(dialog, 'Question', '  New question ')
  type(dialog, 'Answer', 'New answer\n')
  press(dialog, 'Add card')
  press(dialog, 'Add card')

  await expectClosed()
  expect(addCard).toHaveBeenCalledTimes(1)
  expect(addCard.mock.calls[0][0]).toEqual({
    setId: 's1',
    card: {
      question: 'New question',
      answer: 'New answer',
      difficulty: 'medium',
    },
  })
  expect(screen.getByText('New question')).toBeTruthy()
  expect(screen.getByText('4 cards')).toBeTruthy()
  // The dashboard counts cards
  expect(queryClient.getQueryState(['dashboard'])?.isInvalidated).toBe(true)
})

it('does not save a card without text', async () => {
  await openList()
  await click('Add card')
  const dialog = await getDialog()
  type(dialog, 'Question', '   ')
  press(dialog, 'Add card')

  expect(await within(dialog).findByText('Enter a question')).toBeTruthy()
  expect(await within(dialog).findByText('Enter an answer')).toBeTruthy()
  expect(addCard).not.toHaveBeenCalled()
})

it('says when the text is too long instead of cutting it', async () => {
  await openList()
  await click('Add card')
  const dialog = await getDialog()
  type(dialog, 'Question', 'q'.repeat(501))
  type(dialog, 'Answer', 'A')
  press(dialog, 'Add card')

  expect(
    await within(dialog).findByText('Use 500 characters or fewer'),
  ).toBeTruthy()
  expect(getText(dialog, 'Question')).toHaveLength(501)
  expect(addCard).not.toHaveBeenCalled()
})

it('opens each card with its own text', async () => {
  await openList()
  await click('Edit card 1')
  let dialog = await getDialog()
  type(dialog, 'Question', 'Unsaved')
  press(dialog, 'Cancel')
  await expectClosed()

  await click('Edit card 2')
  dialog = await getDialog()
  expect(getText(dialog, 'Question')).toBe('Question 2')
  expect(getText(dialog, 'Answer')).toBe('Answer 2')
})

it('starts typing in the question', async () => {
  await openList()
  await click('Edit card 1')
  const question = within(await getDialog()).getByLabelText('Question')
  await waitFor(() => expect(document.activeElement).toBe(question))
})

it('saves an edited card', async () => {
  const set = makeFlashcardSet()
  updateCard.mockResolvedValue(
    withCards([set.cards[0], { ...set.cards[1], question: 'Better' }]),
  )
  await openList(set)
  await click('Edit card 2')
  const dialog = await getDialog()
  type(dialog, 'Question', 'Better')
  fireEvent.click(within(dialog).getByLabelText('Hard'))
  press(dialog, 'Save card')

  expect(await screen.findByRole('heading', { name: 'Better' })).toBeTruthy()
  expect(updateCard.mock.calls[0][0]).toEqual({
    setId: 's1',
    cardId: 'c2',
    card: { question: 'Better', answer: 'Answer 2', difficulty: 'hard' },
  })
})

it('keeps the text when saving fails, and loads the sets again', async () => {
  updateCard.mockRejectedValue(new Error('gone'))
  await openList()
  await click('Edit card 1')
  const dialog = await getDialog()
  type(dialog, 'Question', 'Better')
  press(dialog, 'Save card')

  await waitFor(() => expect(getSets).toHaveBeenCalledTimes(2))
  expect(getText(await getDialog(), 'Question')).toBe('Better')
})

it('asks before deleting, and can delete the last card', async () => {
  deleteCard.mockResolvedValue(withCards([]))
  await openList(makeFlashcardSet(1))
  await click('Delete card 1')
  const dialog = await getDialog()
  expect(dialog.textContent).toContain('Question 1')
  expect(deleteCard).not.toHaveBeenCalled()
  press(dialog, 'Delete')

  expect(await screen.findByText('No cards in this set')).toBeTruthy()
  expect(deleteCard.mock.calls[0][0]).toEqual({ setId: 's1', cardId: 'c1' })
  await expectClosed()
  expect(screen.getByRole('button', { name: 'Add card' })).toBeTruthy()
})

it('moves the focus to the heading when the deleted card had it', async () => {
  const set = makeFlashcardSet()
  deleteCard.mockResolvedValue(withCards(set.cards.slice(0, 2)))
  await openList(set)
  const opener = await screen.findByRole('button', { name: 'Delete card 3' })
  opener.focus()
  fireEvent.click(opener)
  const dialog = await getDialog()
  within(dialog).getByRole('button', { name: 'Delete' }).focus()
  press(dialog, 'Delete')

  await expectClosed()
  expect(screen.getByText('2 cards')).toBeTruthy()
  expect(document.activeElement).toBe(
    screen.getByRole('heading', { name: 'Edit cards' }),
  )
})

it('goes back to the sets after filling an empty set opened by a link', async () => {
  addCard.mockResolvedValue(makeFlashcardSet(1))
  openTab(makeFlashcardSet(0), '?tab=flashcards&flashcardSetId=s1')
  await click('Edit cards')
  await click('Add card')
  const dialog = await getDialog()
  type(dialog, 'Question', 'Question 1')
  type(dialog, 'Answer', 'Answer 1')
  press(dialog, 'Add card')
  await expectClosed()

  await click('All sets')
  expect(await screen.findByRole('button', { name: 'Study' })).toBeTruthy()
  expect(screen.queryByText('1 of 1')).toBeNull()
})

it('edits the card being studied and stays on it', async () => {
  const set = makeFlashcardSet()
  updateCard.mockResolvedValue(
    withCards([
      set.cards[0],
      { ...set.cards[1], question: 'Better' },
      set.cards[2],
    ]),
  )
  openTab(set)
  await click('Study')
  await click('Next')
  await click('Edit card')
  const dialog = await getDialog()
  expect(getText(dialog, 'Question')).toBe('Question 2')

  // These keys flip and rate a card, but not while someone is typing
  const answer = within(dialog).getByLabelText('Answer')
  for (const key of [' ', '3', 'ArrowRight']) fireEvent.keyDown(answer, { key })

  type(dialog, 'Question', 'Better')
  press(dialog, 'Save card')
  await expectClosed()

  expect(await screen.findByText('Better')).toBeTruthy()
  expect(screen.getByText('2 of 3')).toBeTruthy()
  expect(screen.getByTestId('flashcard-front').hasAttribute('inert')).toBe(
    false,
  )
})
