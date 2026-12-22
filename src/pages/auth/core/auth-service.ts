import { message } from 'antd'
import { loadAuthService } from '@/stores/useAuthStore'

/** Fetches the API client while someone fills in the form, so submitting does not wait for it */
export const preloadAuthService = () => {
  loadAuthService().catch(() => {})
}

/** API errors show their own message; a TypeError means the API client itself could not be downloaded */
export const showLoadError = (error: Error) => {
  if (error instanceof TypeError)
    message.error('Could not connect. Check your connection, then try again.')
}
