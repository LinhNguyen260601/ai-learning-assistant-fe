import { act, renderHook } from '@testing-library/react'
import { message } from 'antd'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { useSleepingServer } from '@/pages/auth/core/useSleepingServer'

const open = vi.spyOn(message, 'open').mockReturnValue(null as any)
const destroy = vi.spyOn(message, 'destroy').mockReturnValue(undefined)
const fetchMock = vi.fn()

beforeEach(() => {
  vi.useFakeTimers()
  fetchMock.mockRejectedValue(new TypeError('offline'))
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

const renderAndSubmit = () => {
  const hook = renderHook(({ isPending }) => useSleepingServer(isPending), {
    initialProps: { isPending: false },
  })
  hook.rerender({ isPending: true })
  return hook
}

it('wakes the server once when the page opens', () => {
  renderAndSubmit()
  expect(fetchMock).toHaveBeenCalledTimes(1)
  expect(fetchMock.mock.calls[0][0]).toMatch(/\/health$/)
})

it('says nothing when the server answers quickly', () => {
  const { rerender } = renderAndSubmit()
  act(() => vi.advanceTimersByTime(4000))
  rerender({ isPending: false })
  act(() => vi.advanceTimersByTime(10000))
  expect(open).not.toHaveBeenCalled()
})

it('explains a slow answer, and stops once it arrives', () => {
  const { rerender } = renderAndSubmit()
  act(() => vi.advanceTimersByTime(5000))
  expect(open).toHaveBeenCalledTimes(1)
  destroy.mockClear()
  rerender({ isPending: false })
  expect(destroy).toHaveBeenCalledTimes(1)
})
