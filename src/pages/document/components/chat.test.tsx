import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import Chat from '@/pages/document/components/Chat'
import { CHAT_STARTERS } from '@/pages/document/core'
import { aiService } from '@/services'
import { renderWithProviders } from '@/test/render'

const getChatHistory = vi.spyOn(aiService, 'getChatHistory')
const sendMessage = vi.spyOn(aiService, 'sendMessage')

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
  sendMessage.mockReturnValue(new Promise(() => {}))
  // Failed questions are logged; keep that out of the test output
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

it('fills the input from a starter without sending', async () => {
  renderWithProviders(<Chat />, route)
  fireEvent.click(await screen.findByRole('button', { name: CHAT_STARTERS[0] }))
  const input = await findInput()
  expect(input.value).toBe(CHAT_STARTERS[0])
  expect(document.activeElement).toBe(input)
  expect(sendMessage).not.toHaveBeenCalled()
})

it('does not send while a word is being composed', async () => {
  renderWithProviders(<Chat />, route)
  const input = await findInput()
  fireEvent.change(input, { target: { value: 'tiếng Việt' } })
  fireEvent.keyDown(input, { key: 'Enter', isComposing: true })
  expect(input.value).toBe('tiếng Việt')
  expect(sendMessage).not.toHaveBeenCalled()

  fireEvent.keyDown(input, { key: 'Enter' })
  await waitFor(() => expect(sendMessage).toHaveBeenCalledTimes(1))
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
  sendMessage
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
  await waitFor(() => expect(sendMessage).toHaveBeenCalledTimes(2))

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
  sendMessage.mockReturnValue(
    new Promise((_, reject) => {
      fail = () => reject(new Error('down'))
    }),
  )
  renderWithProviders(<Chat />, route)
  const input = await findInput()
  send(input, 'Failed question')
  await waitFor(() => expect(sendMessage).toHaveBeenCalledTimes(1))
  fireEvent.change(input, { target: { value: 'Next draft' } })
  fail()
  await waitFor(() => expect(input.value).toContain('Failed question'))
  expect(input.value).toContain('Next draft')
})
