import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import Chat from '@/pages/document/components/Chat'
import { CHAT_STARTERS } from '@/pages/document/core'
import { aiService } from '@/services'
import { renderWithProviders } from '@/test/render'

const getChatHistory = vi.spyOn(aiService, 'getChatHistory')
const streamMessage = vi.spyOn(aiService, 'streamMessage')

const route = {
  path: '/_authenticated/documents/$id',
  initialEntry: '/documents/d1',
}

const findInput = () =>
  screen.findByRole<HTMLTextAreaElement>('textbox', {
    name: 'Ask about this document',
  })

beforeEach(() => {
  getChatHistory.mockResolvedValue([])
  streamMessage.mockReturnValue(new Promise(() => {}))
  // Failed questions are logged; keep that out of the test output
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

it('fills the input from a starter without sending', async () => {
  renderWithProviders(<Chat />, route)
  fireEvent.click(await screen.findByRole('button', { name: CHAT_STARTERS[0] }))
  const input = await findInput()
  expect(input.value).toBe(CHAT_STARTERS[0])
  expect(document.activeElement).toBe(input)
  expect(streamMessage).not.toHaveBeenCalled()
})

it('does not send while a word is being composed', async () => {
  renderWithProviders(<Chat />, route)
  const input = await findInput()
  fireEvent.change(input, { target: { value: 'tiếng Việt' } })
  fireEvent.keyDown(input, { key: 'Enter', isComposing: true })
  expect(input.value).toBe('tiếng Việt')
  expect(streamMessage).not.toHaveBeenCalled()

  fireEvent.keyDown(input, { key: 'Enter' })
  await waitFor(() => expect(streamMessage).toHaveBeenCalledTimes(1))
  expect(screen.getByText('tiếng Việt')).toBeTruthy()
})

it('hides the starters once there are messages', async () => {
  getChatHistory.mockResolvedValue([
    {
      _id: 'm1',
      role: 'assistant',
      content: 'Osmosis moves water.',
      relevantChunks: [],
      timestamp: '2026-12-22T00:00:00Z',
    },
  ])
  renderWithProviders(<Chat />, route)
  await screen.findByText('Osmosis moves water.')
  expect(screen.queryByRole('button', { name: CHAT_STARTERS[0] })).toBeNull()
})

const historyMessage = (role: 'user' | 'assistant', content: string) => ({
  _id: content,
  role,
  content,
  relevantChunks: [],
  timestamp: '2026-12-22T00:00:00Z',
})

it('links a cited page to the document', async () => {
  getChatHistory.mockResolvedValue([
    historyMessage('assistant', 'Water moves [p. 12] [p. 13].'),
  ])
  renderWithProviders(<Chat />, route)
  const link = await screen.findByRole('link', { name: 'Open page 12' })
  expect(link.getAttribute('href')).toBe('/documents/d1?tab=content&page=12')
  expect(screen.getByRole('link', { name: 'Open page 13' })).toBeTruthy()
})

const send = (input: HTMLTextAreaElement, value: string) => {
  fireEvent.change(input, { target: { value } })
  fireEvent.keyDown(input, { key: 'Enter' })
}

it('keeps a follow-up question when the earlier history arrives late', async () => {
  const saved = [
    historyMessage('user', 'First question'),
    historyMessage('assistant', 'First answer'),
  ]
  let finishHistory = () => {}
  let failSecond = () => {}
  getChatHistory.mockResolvedValueOnce([]).mockReturnValue(
    new Promise((resolve) => {
      finishHistory = () => resolve(saved)
    }),
  )
  streamMessage
    .mockResolvedValueOnce({ answer: 'First answer' } as never)
    .mockReturnValueOnce(
      new Promise((_, reject) => {
        failSecond = () => reject(new Error('down'))
      }),
    )

  renderWithProviders(<Chat />, route)
  const input = await findInput()
  await screen.findByRole('button', { name: CHAT_STARTERS[0] })
  send(input, 'First question')
  await screen.findByText('First answer')
  await waitFor(() => expect(getChatHistory).toHaveBeenCalledTimes(2))
  send(input, 'Second question')
  await waitFor(() => expect(streamMessage).toHaveBeenCalledTimes(2))

  await act(async () => {
    finishHistory()
    await new Promise((resolve) => setTimeout(resolve, 20))
  })
  expect(screen.getAllByText('First question')).toHaveLength(1)
  expect(screen.getAllByText('First answer')).toHaveLength(1)
  expect(screen.getByText('Second question', { selector: 'li' })).toBeTruthy()

  // A failed question goes back to the input, and earlier messages stay
  failSecond()
  await waitFor(() => expect(input.value).toBe('Second question'))
  expect(screen.queryByText('Second question', { selector: 'li' })).toBeNull()
  expect(screen.getByText('First answer')).toBeTruthy()
})

it('keeps what was typed next when a question fails', async () => {
  let fail = () => {}
  streamMessage.mockReturnValue(
    new Promise((_, reject) => {
      fail = () => reject(new Error('down'))
    }),
  )
  renderWithProviders(<Chat />, route)
  const input = await findInput()
  send(input, 'Failed question')
  await waitFor(() => expect(streamMessage).toHaveBeenCalledTimes(1))
  fireEvent.change(input, { target: { value: 'Next draft' } })
  fail()
  await waitFor(() => expect(input.value).toContain('Failed question'))
  expect(input.value).toContain('Next draft')
})

/** Sends a question and lets the test write the answer */
const askQuestion = async () => {
  let write = (_answer: string) => {}
  let finish = (_answer: string) => {}
  let fail = () => {}
  streamMessage.mockImplementation((_payload, onText) => {
    write = onText
    return new Promise((resolve, reject) => {
      finish = (answer) => resolve({ answer } as never)
      fail = () => reject(new Error('down'))
    })
  })
  const { container } = renderWithProviders(<Chat />, route)
  const input = await findInput()
  await screen.findByRole('button', { name: CHAT_STARTERS[0] })
  send(input, 'What moves?')
  await screen.findByText('Writing an answer')
  return {
    container,
    input,
    write: (answer: string) => act(() => write(answer)),
    finish: (answer: string) => {
      getChatHistory.mockResolvedValue([
        historyMessage('user', 'What moves?'),
        historyMessage('assistant', answer),
      ])
      finish(answer)
    },
    fail: () => fail(),
  }
}

it('shows the answer while it is being written', async () => {
  const { container, write, finish } = await askQuestion()
  write('Water')
  expect(screen.getByText('Water')).toBeTruthy()
  expect(screen.queryByText('Writing an answer')).toBeNull()
  // Screen readers get the whole answer once, not every piece of it
  expect(container.querySelector('[aria-live]')?.textContent).not.toContain(
    'Water',
  )
  write('Water moves')
  expect(screen.getByText('Water moves')).toBeTruthy()

  finish('Water moves [p. 2].')
  await screen.findByRole('link', { name: 'Open page 2' })
  await waitFor(() =>
    expect(screen.getAllByText(/Water moves/)).toHaveLength(1),
  )
  expect(container.querySelector('[aria-live]')?.textContent).toContain(
    'Water moves',
  )
})

it('removes a half written answer that fails', async () => {
  const { input, write, fail } = await askQuestion()
  write('Water')
  fail()
  await waitFor(() => expect(input.value).toBe('What moves?'))
  expect(screen.queryByText('Water')).toBeNull()
})

it('stops following the answer when the student scrolls up', async () => {
  const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView')
  const { container, write } = await askQuestion()
  const scroller = container.querySelector('.overflow-y-auto')!
  const scrollTo = (scrollTop: number) => {
    Object.defineProperties(scroller, {
      scrollHeight: { value: 1000, configurable: true },
      clientHeight: { value: 400, configurable: true },
      scrollTop: { value: scrollTop, configurable: true },
    })
    fireEvent.scroll(scroller)
  }
  scrollTo(600)
  scrollIntoView.mockClear()
  write('Water')
  expect(scrollIntoView).toHaveBeenCalledTimes(1)

  scrollTo(300)
  write('Water moves')
  expect(scrollIntoView).toHaveBeenCalledTimes(1)

  scrollTo(600)
  write('Water moves.')
  expect(scrollIntoView).toHaveBeenCalledTimes(2)
})

it('never shows an answer twice', async () => {
  const { container, input, write, finish } = await askQuestion()
  // A copy would be there for a moment only, so look at every change
  let mostCopies = 0
  const observer = new MutationObserver(() => {
    mostCopies = Math.max(mostCopies, screen.queryAllByText('Water').length)
  })
  observer.observe(container, { childList: true, subtree: true })

  write('Water')
  finish('Water')
  await waitFor(() => expect(getChatHistory).toHaveBeenCalledTimes(2))
  send(input, 'What else?')
  await screen.findByText('Writing an answer')
  observer.disconnect()
  expect(mostCopies).toBe(1)
})
