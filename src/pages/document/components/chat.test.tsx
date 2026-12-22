import { fireEvent, screen, waitFor } from '@testing-library/react'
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
