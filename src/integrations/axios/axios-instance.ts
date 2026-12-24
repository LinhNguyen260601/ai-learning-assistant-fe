import axios from 'axios'
import type { AxiosError, InternalAxiosRequestConfig } from 'axios'
import { useAuthStore } from '@/stores'
import { authService } from '@/services'
import { SESSION_EXPIRED_FLAG } from '@/constants/session'

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000,
})

type RetryableConfig = InternalAxiosRequestConfig & { _retried?: boolean }

/** Set on the error when the session ended, so callers skip their own toast. */
export const SESSION_EXPIRED = 'isSessionExpired'

// Login, register, refresh and logout answer 401 for their own reasons.
const AUTH_ENDPOINTS = [
  '/auth/login',
  '/auth/register',
  '/auth/refresh',
  '/auth/logout',
]

const createHeaderToken = () => {
  const token = useAuthStore.getState().token
  return token ? `Bearer ${token}` : ''
}

axiosInstance.interceptors.request.use((config) => {
  config.headers.Authorization = createHeaderToken()
  config.headers.Accept = 'application/json'
  // The server plans reviews and counts streaks by the student's own days
  config.headers['X-Time-Zone'] =
    Intl.DateTimeFormat().resolvedOptions().timeZone
  return config
})

/** Reads the session another tab may have saved since this tab loaded. */
const readStoredRefreshToken = async (): Promise<string | null> => {
  await useAuthStore.persist.rehydrate()
  return useAuthStore.getState().refreshToken
}

let refreshPromise: Promise<string> | null = null

/**
 * Gets a new access token. Parallel 401s share one refresh request, because
 * the server rotates the refresh token and only accepts it once.
 */
const refreshAccessToken = (): Promise<string> => {
  if (refreshPromise) return refreshPromise

  refreshPromise = (async () => {
    const usedToken = useAuthStore.getState().refreshToken
    if (!usedToken) throw new Error('No refresh token')

    try {
      const tokens = await authService.refresh(usedToken)
      useAuthStore.getState().setTokens(tokens)
      return tokens.token
    } catch (error) {
      // Another tab may have rotated the token first: use its new session.
      const latest = await readStoredRefreshToken()
      const { token } = useAuthStore.getState()
      if (latest && latest !== usedToken && token) return token
      throw error
    }
  })().finally(() => {
    refreshPromise = null
  })

  return refreshPromise
}

let isLoggingOut = false

/** Ends the session and sends the user to the login page. */
export const expireSession = () => {
  if (isLoggingOut) return
  isLoggingOut = true

  useAuthStore.getState().clearSession()
  // The login page shows the message after the reload below.
  sessionStorage.setItem(SESSION_EXPIRED_FLAG, '1')
  // A full page load also drops cached queries that belong to the old user.
  window.location.replace('/login')
}

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetryableConfig | undefined
    const isAuthEndpoint = AUTH_ENDPOINTS.some((url) =>
      config?.url?.startsWith(url),
    )

    if (
      error.response?.status !== 401 ||
      !config ||
      config._retried ||
      isAuthEndpoint
    ) {
      return Promise.reject(error)
    }

    config._retried = true

    try {
      const newToken = await refreshAccessToken()
      config.headers.Authorization = `Bearer ${newToken}`
      return axiosInstance(config)
    } catch {
      expireSession()
      Object.assign(error, { [SESSION_EXPIRED]: true })
      return Promise.reject(error)
    }
  },
)

// Keep tabs in sync: a logout or token refresh in one tab applies to all.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== 'auth-storage') return

    const hadSession = !!useAuthStore.getState().token
    // rehydrate() returns void or a Promise depending on the storage type
    void Promise.resolve(useAuthStore.persist.rehydrate()).then(() => {
      const hasSession = !!useAuthStore.getState().token
      if (hadSession && !hasSession && !isLoggingOut) {
        isLoggingOut = true
        window.location.replace('/login')
      }
    })
  })
}

export default axiosInstance
