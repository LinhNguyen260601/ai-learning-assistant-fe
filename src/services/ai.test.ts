import { message } from 'antd'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { aiService } from '@/services'

const showMessage = vi.spyOn(message, 'open')
const fetchMock = vi.fn()

const answerWith = (...events: Array<object>) =>
  fetchMock.mockResolvedValue(
    new Response(events.map((event) => `${JSON.stringify(event)}\n`).join('')),
  )

const send = (onText: (answer: string) => void = () => {}) =>
  aiService.streamMessage({ documentId: 'd1', question: 'Hi' }, onText)

beforeEach(() => {
  // A real message would still be rendering when the test environment closes
  showMessage.mockReset().mockReturnValue(undefined as never)
  vi.stubGlobal('fetch', fetchMock)
})
afterEach(() => vi.unstubAllGlobals())

it('reports the answer so far, then returns the saved one', async () => {
  answerWith(
    { type: 'text', text: 'Water' },
    { type: 'text', text: ' moves.' },
    { type: 'done', data: { answer: 'Water moves.' } },
  )
  const onText = vi.fn()
  expect((await send(onText)).answer).toBe('Water moves.')
  expect(onText.mock.calls).toEqual([['Water'], ['Water moves.']])
})

it('fails with the reason when the answer fails halfway', async () => {
  answerWith(
    { type: 'text', text: 'Water' },
    { type: 'error', message: 'The AI has reached its usage limit' },
  )
  await expect(send()).rejects.toThrow('usage limit')
  expect(showMessage.mock.calls[0][0]).toMatchObject({
    content: 'The AI has reached its usage limit',
  })
})

it('fails when the connection ends before the answer does', async () => {
  answerWith({ type: 'text', text: 'Water' })
  await expect(send()).rejects.toThrow()
  expect(showMessage).toHaveBeenCalledTimes(1)
})
