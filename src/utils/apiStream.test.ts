import { message } from 'antd'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { apiStream } from '@/utils'

const showMessage = vi.spyOn(message, 'open')
const fetchMock = vi.fn()

/** A body that arrives in these pieces */
const makeBody = (pieces: Array<Uint8Array>) =>
  new ReadableStream<Uint8Array>({
    start(controller) {
      pieces.forEach((piece) => controller.enqueue(piece))
      controller.close()
    },
  })

const read = async () => {
  const texts: Array<string> = []
  const data = await apiStream({
    url: 'http://api.test/chat',
    data: { question: 'Hi' },
    onText: (text) => texts.push(text),
  })
  return { texts, data }
}

beforeEach(() => {
  // A real message would still be rendering when the test environment closes
  showMessage.mockReset().mockReturnValue(undefined as never)
  vi.stubGlobal('fetch', fetchMock)
})
afterEach(() => vi.unstubAllGlobals())

it('reads lines and letters that are split between pieces', async () => {
  const bytes = new TextEncoder().encode(
    '{"type":"text","text":"tế bào"}\n{"type":"done","data":1}\n',
  )
  for (let i = 1; i < bytes.length; i++) {
    fetchMock.mockResolvedValue(
      new Response(makeBody([bytes.slice(0, i), bytes.slice(i)])),
    )
    expect(await read()).toEqual({ texts: ['tế bào'], data: 1 })
  }
})

it("shows the server's reason when the request is refused", async () => {
  fetchMock.mockResolvedValue(
    new Response(JSON.stringify({ message: 'Document not found' }), {
      status: 404,
    }),
  )
  await expect(read()).rejects.toThrow()
  expect(showMessage.mock.calls[0][0]).toMatchObject({
    type: 'error',
    content: 'Document not found',
  })
})
