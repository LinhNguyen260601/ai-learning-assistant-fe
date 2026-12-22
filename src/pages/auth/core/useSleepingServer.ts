import { message } from 'antd'
import { useEffect } from 'react'

const NOTICE_KEY = 'server-waking-up'
const NOTICE_DELAY = 5000

/**
 * The API's free hosting sleeps when nobody uses it and needs up to a minute to
 * start. Wakes it while the form is being filled in, and explains the wait if
 * submitting is still slow.
 */
export const useSleepingServer = (isPending: boolean) => {
  useEffect(() => {
    // Only the visit matters, so the answer is not read
    fetch(`${import.meta.env.VITE_API_URL}/health`, { mode: 'no-cors' }).catch(
      () => {},
    )
  }, [])

  useEffect(() => {
    if (!isPending) return

    const timer = setTimeout(() => {
      message.open({
        key: NOTICE_KEY,
        type: 'loading',
        content: 'Waking up the server. This can take a minute.',
        duration: 0,
      })
    }, NOTICE_DELAY)

    return () => {
      clearTimeout(timer)
      message.destroy(NOTICE_KEY)
    }
  }, [isPending])
}
