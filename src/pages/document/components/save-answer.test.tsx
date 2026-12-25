import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import type { FlashcardSet } from '@/types'
import Chat from '@/pages/document/components/Chat'
import { aiService, flashcardsService } from '@/services'
import { makeFlashcardSet } from '@/test/fixtures'
import { renderWithProviders } from '@/test/render'

const getChatHistory = vi.spyOn(aiService, 'getChatHistory')
const streamMessage = vi.spyOn(aiService, 'streamMessage')
const getSets = vi.spyOn(flashcardsService, 'getFlashcardSets')
const addCard = vi.spyOn(flashcardsService, 'addCard')
const createSet = vi.spyOn(flashcardsService, 'createSet')

const ANSWER = 'Osmosis moves **water**. [p. 12]\n\n- It needs a membrane'

const makeMessage = (role: 'user' | 'assistant', content: string) => ({
  _id: content,
  role,
  content,
  relevantChunks: [],
  timestamp: '2026-12-22T00:00:00Z',
})

const HISTORY = [
  makeMessage('user', 'What is osmosis?'),
  makeMessage('assistant', ANSWER),
  makeMessage('user', 'What is a cell?'),
  makeMessage('assistant', 'The smallest unit of life.'),
]

const older: FlashcardSet = {
  ...makeFlashcardSet(1),
  _id: 'older',
  createdAt: '2026-12-10T12:00:00Z',
}
const newer: FlashcardSet = {
  ...makeFlashcardSet(3),
  _id: 'newer',
  createdAt: '2026-12-20T12:00:00Z',
}
const created: FlashcardSet = {
  ...makeFlashcardSet(1),
  _id: 'created',
  createdAt: '2026-12-25T12:00:00Z',
}
const NEWER_LABEL = '3 flashcards · 20 Dec 2026'
const OLDER_LABEL = '1 flashcard · 10 Dec 2026'

const respondWith = (...flashcardSets: Array<FlashcardSet>) => ({
  flashcardSets,
  count: flashcardSets.length,
})

const openChat = () =>
  renderWithProviders(<Chat />, {
    path: '/_authenticated/documents/$id',
    initialEntry: '/documents/d1',
  })

const findSaveButtons = () =>
  screen.findAllByRole('button', { name: 'Save as flashcard' })

/** Opens the dialog for the first or second answer */
const openDialog = async (index = 0) => {
  const button = (await findSaveButtons())[index]
  button.focus()
  fireEvent.click(button)
  return screen.findByRole('dialog', { name: 'Save as flashcard' })
}

const getButton = (dialog: HTMLElement, name: string) =>
  within(dialog).getByRole<HTMLButtonElement>('button', { name })
const press = (dialog: HTMLElement, name: string) =>
  fireEvent.click(getButton(dialog, name))
const getField = (dialog: HTMLElement, label: string) =>
  within(dialog).getByRole<HTMLTextAreaElement>('textbox', { name: label })
const type = (dialog: HTMLElement, label: string, value: string) =>
  fireEvent.change(getField(dialog, label), { target: { value } })
const expectClosed = () =>
  waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
/** Waits for the sets, which are loaded when the dialog opens */
const waitForSets = (dialog: HTMLElement) =>
  waitFor(() => expect(getButton(dialog, 'Save card').disabled).toBe(false))

const chooseSet = async (dialog: HTMLElement, label: string) => {
  fireEvent.mouseDown(within(dialog).getByRole('combobox', { name: 'Save to' }))
  fireEvent.click(await screen.findByTitle(label))
}

beforeEach(() => {
  getChatHistory.mockResolvedValue(HISTORY)
  streamMessage.mockReturnValue(new Promise(() => {}))
  getSets.mockResolvedValue(respondWith(older, newer))
  addCard.mockResolvedValue(newer)
  createSet.mockResolvedValue(created)
})

it('offers to save finished answers only', async () => {
  streamMessage.mockImplementation((_payload, onText) => {
    onText('Still writing')
    return new Promise(() => {})
  })
  openChat()
  expect(await findSaveButtons()).toHaveLength(2)

  const input = await screen.findByRole('textbox', {
    name: 'Ask about this document',
  })
  fireEvent.change(input, { target: { value: 'And then?' } })
  fireEvent.keyDown(input, { key: 'Enter' })
  await screen.findByText('Still writing')
  expect(await findSaveButtons()).toHaveLength(2)
})

it('shows the question and the formatted answer', async () => {
  openChat()
  const dialog = await openDialog()
  expect(getField(dialog, 'Question').value).toBe('What is osmosis?')
  const answer = within(dialog).getByRole('group', { name: 'Answer' })
  expect(within(answer).getByText('water').tagName).toBe('STRONG')
  expect(answer.textContent).toContain('[p. 12]')
  expect(within(answer).queryByRole('link')).toBeNull()
  await waitFor(() =>
    expect(document.activeElement).toBe(getField(dialog, 'Question')),
  )
})

it('saves to the newest set once, and gives the focus back', async () => {
  openChat()
  const dialog = await openDialog()
  await waitForSets(dialog)
  expect(within(dialog).getByText(NEWER_LABEL)).toBeTruthy()
  press(dialog, 'Save card')
  press(dialog, 'Save card')

  await expectClosed()
  expect(addCard).toHaveBeenCalledTimes(1)
  expect(addCard.mock.calls[0][0]).toEqual({
    setId: 'newer',
    card: {
      question: 'What is osmosis?',
      answer: ANSWER,
      difficulty: 'medium',
    },
  })
  expect(createSet).not.toHaveBeenCalled()
  expect(document.activeElement).toBe((await findSaveButtons())[0])
})

it('edits the Markdown of the answer', async () => {
  openChat()
  const dialog = await openDialog()
  await waitForSets(dialog)
  press(dialog, 'Edit answer')
  const field = getField(dialog, 'Answer')
  expect(field.value).toBe(ANSWER)
  await waitFor(() => expect(document.activeElement).toBe(field))
  type(dialog, 'Answer', 'Only **water** moves')
  press(dialog, 'Save card')

  await expectClosed()
  expect(addCard.mock.calls[0][0].card.answer).toBe('Only **water** moves')
})

it('shows text that is too long in full, with the reason', async () => {
  getChatHistory.mockResolvedValue([
    makeMessage('user', 'q'.repeat(501)),
    makeMessage('assistant', 'a'.repeat(10_001)),
  ])
  openChat()
  const dialog = await openDialog()
  expect(
    await within(dialog).findByText('Use 500 characters or fewer'),
  ).toBeTruthy()
  expect(
    await within(dialog).findByText('Use 10,000 characters or fewer'),
  ).toBeTruthy()
  expect(getField(dialog, 'Question').value).toHaveLength(501)
  expect(getField(dialog, 'Answer').value).toHaveLength(10_001)

  await waitForSets(dialog)
  press(dialog, 'Save card')
  await act(() => new Promise((resolve) => setTimeout(resolve, 50)))
  expect(addCard).not.toHaveBeenCalled()
})

it('leaves the question empty when nothing was asked', async () => {
  getChatHistory.mockResolvedValue([makeMessage('assistant', 'Welcome')])
  openChat()
  const dialog = await openDialog()
  await waitForSets(dialog)
  expect(getField(dialog, 'Question').value).toBe('')
  expect(within(dialog).queryByText('Enter a question')).toBeNull()
  press(dialog, 'Save card')
  expect(await within(dialog).findByText('Enter a question')).toBeTruthy()
  expect(addCard).not.toHaveBeenCalled()
})

it('saves to another set, and offers that set next time', async () => {
  addCard.mockResolvedValue(older)
  openChat()
  const dialog = await openDialog()
  await waitForSets(dialog)
  await chooseSet(dialog, OLDER_LABEL)
  press(dialog, 'Save card')
  await expectClosed()
  expect(addCard.mock.calls[0][0].setId).toBe('older')

  const next = await openDialog(1)
  expect(await within(next).findByText(OLDER_LABEL)).toBeTruthy()
})

it('forgets a set that was chosen but not saved to', async () => {
  openChat()
  const dialog = await openDialog()
  await waitForSets(dialog)
  await chooseSet(dialog, OLDER_LABEL)
  press(dialog, 'Cancel')
  await expectClosed()

  press(await openDialog(1), 'Save card')
  await waitFor(() => expect(addCard).toHaveBeenCalled())
  expect(addCard.mock.calls[0][0].setId).toBe('newer')
})

it('creates one new set, and offers it next time', async () => {
  const { queryClient } = openChat()
  queryClient.setQueryData(['documents'], {})
  const dialog = await openDialog()
  await waitForSets(dialog)
  await chooseSet(dialog, 'New set')
  press(dialog, 'Save card')
  press(dialog, 'Save card')
  await expectClosed()

  expect(createSet).toHaveBeenCalledTimes(1)
  expect(createSet.mock.calls[0][0]).toEqual({
    documentId: 'd1',
    card: {
      question: 'What is osmosis?',
      answer: ANSWER,
      difficulty: 'medium',
    },
  })
  expect(addCard).not.toHaveBeenCalled()
  // The documents list shows how many sets each document has
  expect(queryClient.getQueryState(['documents'])?.isInvalidated).toBe(true)

  getSets.mockResolvedValue(respondWith(older, newer, created))
  const next = await openDialog(1)
  expect(
    await within(next).findByText('1 flashcard · 25 Dec 2026'),
  ).toBeTruthy()
})

it('creates the first set without asking where to save', async () => {
  getSets.mockResolvedValue(respondWith({ ...newer, documentId: 'd2' }))
  openChat()
  const dialog = await openDialog()
  await waitForSets(dialog)
  expect(within(dialog).queryByText('Save to')).toBeNull()
  press(dialog, 'Save card')
  await expectClosed()
  expect(createSet).toHaveBeenCalledTimes(1)
})

it('waits for the sets before saving', async () => {
  getSets.mockReturnValue(new Promise(() => {}))
  openChat()
  const dialog = await openDialog()
  expect(getButton(dialog, 'Save card').disabled).toBe(true)
  // Enter in a form also submits it
  fireEvent.submit(dialog.querySelector('form')!)
  await act(() => new Promise((resolve) => setTimeout(resolve, 50)))
  expect(createSet).not.toHaveBeenCalled()
})

it('does not create a set when the sets did not load', async () => {
  getSets.mockRejectedValueOnce(new Error('down'))
  openChat()
  const dialog = await openDialog()
  expect(
    await within(dialog).findByText('Your flashcard sets did not load'),
  ).toBeTruthy()
  expect(getButton(dialog, 'Save card').disabled).toBe(true)
  press(dialog, 'Try again')
  expect(await within(dialog).findByText(NEWER_LABEL)).toBeTruthy()
  expect(getButton(dialog, 'Save card').disabled).toBe(false)
})

it('keeps the text and picks another set when the chosen one is gone', async () => {
  addCard.mockRejectedValue(new Error('gone'))
  openChat()
  const dialog = await openDialog()
  await waitForSets(dialog)
  type(dialog, 'Question', 'Better question')
  getSets.mockResolvedValue(respondWith(older))
  press(dialog, 'Save card')

  expect(await within(dialog).findByText(OLDER_LABEL)).toBeTruthy()
  expect(getField(dialog, 'Question').value).toBe('Better question')
})

it('opens each answer with its own text, as a preview', async () => {
  openChat()
  const first = await openDialog()
  type(first, 'Question', 'Unsaved')
  press(first, 'Edit answer')
  type(first, 'Answer', 'Unsaved')
  press(first, 'Cancel')
  await expectClosed()

  const second = await openDialog(1)
  expect(getField(second, 'Question').value).toBe('What is a cell?')
  expect(
    within(second).getByRole('group', { name: 'Answer' }).textContent,
  ).toContain('The smallest unit of life.')
})

it('keeps the edited text when another answer arrives', async () => {
  let finish = () => {}
  streamMessage.mockReturnValue(
    new Promise((resolve) => {
      finish = () => resolve({ answer: 'Third answer' } as never)
    }),
  )
  openChat()
  const input = await screen.findByRole('textbox', {
    name: 'Ask about this document',
  })
  await findSaveButtons()
  fireEvent.change(input, { target: { value: 'Third question' } })
  fireEvent.keyDown(input, { key: 'Enter' })
  await waitFor(() => expect(streamMessage).toHaveBeenCalled())

  const dialog = await openDialog()
  type(dialog, 'Question', 'Edited')
  getChatHistory.mockResolvedValue([
    ...HISTORY,
    makeMessage('user', 'Third question'),
    makeMessage('assistant', 'Third answer'),
  ])
  act(() => finish())
  await screen.findByText('Third answer')
  expect(getField(dialog, 'Question').value).toBe('Edited')
})

it('still shows a set generated elsewhere when the reload was cut short', async () => {
  const { queryClient } = openChat()
  // The list from before a set was generated in the Flashcards tab
  queryClient.setQueryData(['flashcard-sets'], respondWith(older))
  await queryClient.invalidateQueries({ queryKey: ['flashcard-sets'] })
  getSets.mockReturnValueOnce(new Promise(() => {}))
  addCard.mockResolvedValue(older)
  const dialog = await openDialog()
  await waitForSets(dialog)
  press(dialog, 'Save card')
  await expectClosed()

  await waitFor(() =>
    expect(queryClient.getQueryData(['flashcard-sets'])).toEqual(
      respondWith(older, newer),
    ),
  )
  expect(getSets).toHaveBeenCalledTimes(2)
})

it('does not create a set while an old, empty list is reloading', async () => {
  let finish = () => {}
  const { queryClient } = openChat()
  queryClient.setQueryData(['flashcard-sets'], respondWith())
  await queryClient.invalidateQueries({ queryKey: ['flashcard-sets'] })
  getSets.mockReturnValueOnce(
    new Promise((resolve) => {
      finish = () => resolve(respondWith(newer))
    }),
  )
  const dialog = await openDialog()
  expect(getButton(dialog, 'Save card').disabled).toBe(true)
  act(() => finish())
  expect(await within(dialog).findByText(NEWER_LABEL)).toBeTruthy()
  expect(getButton(dialog, 'Save card').disabled).toBe(false)
})
