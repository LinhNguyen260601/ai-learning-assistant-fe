import { AxiosError } from 'axios'
import type { AxiosRequestConfig } from 'axios'
import type { StreamEvent } from '@/types'
import axiosInstance from '@/integrations/axios/axios-instance'
import { StreamError, showApiError } from '@/utils/apiCall'

const CUT_OFF = 'The answer was cut off. Please try again.'

/** Reads JSON objects that are sent one on a line */
async function* readLines<T>(
  body: ReadableStream<Uint8Array>,
): AsyncGenerator<T> {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let waiting = ''
  for (;;) {
    const { done, value } = await reader.read()
    if (done) return
    // A piece can end in the middle of a line, or even of a letter
    const lines = (waiting + decoder.decode(value, { stream: true })).split(
      '\n',
    )
    waiting = lines.pop() ?? ''
    for (const line of lines) yield JSON.parse(line) as T
  }
}

/** The reason for a refused request is still an unread stream */
const readRefusal = async (error: unknown) => {
  if (!(error instanceof AxiosError) || !error.response) return
  const { response } = error
  if (response.data instanceof ReadableStream)
    response.data = await new Response(response.data).json().catch(() => null)
}

interface StreamRequest<TRequest> {
  url: string
  data: TRequest
  config?: AxiosRequestConfig
  /** Gets each new piece of the answer */
  onText: (text: string) => void
}

const requestStream = async <TRequest, TDone>({
  url,
  data,
  config,
  onText,
}: StreamRequest<TRequest>): Promise<TDone> => {
  const response = await axiosInstance.post<ReadableStream<Uint8Array>>(
    url,
    data,
    // Only this adapter can hand over a response that is still arriving
    { ...config, adapter: 'fetch', responseType: 'stream' },
  )
  try {
    for await (const event of readLines<StreamEvent<TDone>>(response.data)) {
      if (event.type === 'done') return event.data
      if (event.type === 'error') throw new StreamError(event.message)
      onText(event.text)
    }
  } catch (error) {
    throw error instanceof StreamError ? error : new StreamError(CUT_OFF)
  }
  throw new StreamError(CUT_OFF)
}

/**
 * Posts a request whose answer arrives while it is being written. Returns what
 * the server sends at the end, and shows a message when it fails.
 */
export const apiStream = async <TRequest = unknown, TDone = unknown>(
  request: StreamRequest<TRequest>,
): Promise<TDone> => {
  try {
    return await requestStream<TRequest, TDone>(request)
  } catch (error) {
    await readRefusal(error)
    showApiError(error)
    throw error
  }
}
