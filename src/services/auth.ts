import { message } from 'antd'
import axios from 'axios'
import type { ApiReponse, AuthTokens, User } from '@/types'
import { apiCall } from '@/utils'

// Refresh and logout bypass the shared axios instance and its interceptors,
// so a failing refresh can never trigger another refresh.
const sessionClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000,
})

// The API sleeps when unused; signing in or registering is often what wakes it
const WAKE_UP_TIMEOUT = 60000

const AuthService = {
  register: async (
    payload: Pick<User, 'username' | 'email' | 'password'>,
  ): Promise<{ user: Omit<User, 'password'> } & AuthTokens> => {
    const response = await apiCall<
      Pick<User, 'username' | 'email' | 'password'>,
      ApiReponse<{ user: Omit<User, 'password'> } & AuthTokens>
    >({
      url: '/auth/register',
      method: 'POST',
      data: payload,
      config: { timeout: WAKE_UP_TIMEOUT },
    })
    if (!response?.success) throw new Error(response?.message)
    message.success(response.message)
    return response.data
  },
  login: async (
    payload: Pick<User, 'email' | 'password'>,
  ): Promise<{ user: Omit<User, 'password'> } & AuthTokens> => {
    const response = await apiCall<
      Pick<User, 'email' | 'password'>,
      ApiReponse<{ user: Omit<User, 'password'> } & AuthTokens>
    >({
      url: '/auth/login',
      method: 'POST',
      data: payload,
      config: { timeout: WAKE_UP_TIMEOUT },
    })
    if (!response?.success) throw new Error(response?.message)
    message.success(response.message)
    return response.data
  },
  refresh: async (refreshToken: string): Promise<AuthTokens> => {
    const response = await sessionClient.post<ApiReponse<AuthTokens>>(
      '/auth/refresh',
      { refreshToken },
    )
    return response.data.data
  },
  logout: async (refreshToken: string): Promise<void> => {
    try {
      await sessionClient.post('/auth/logout', { refreshToken })
    } catch {
      // The session is already cleared locally; nothing else to do.
    }
  },
  getMe: async (): Promise<Omit<User, 'password'>> => {
    const response = await apiCall<
      {},
      ApiReponse<{ user: Omit<User, 'password'> }>
    >({
      url: '/auth/me',
      method: 'GET',
    })
    if (!response?.success) throw new Error(response?.message)
    return response.data.user
  },
  updateMe: async (
    payload: Partial<User> & { profileImageFile?: File | null },
  ): Promise<Omit<User, 'password'>> => {
    const { profileImageFile, ...rest } = payload

    const formData = new FormData()

    Object.entries(rest).forEach(([key, value]) => {
      formData.append(key, String(value))
    })

    if (profileImageFile) {
      formData.append('profileImage', profileImageFile)
    }

    const response = await apiCall<
      FormData,
      ApiReponse<{ user: Omit<User, 'password'> }>
    >({
      url: '/auth/me',
      method: 'PATCH',
      data: formData,
      config: {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      },
    })
    if (!response?.success) throw new Error(response?.message)
    message.success(response.message)
    return response.data.user
  },
  changePassword: async (payload: {
    currentPassword: string
    newPassword: string
  }): Promise<AuthTokens> => {
    const response = await apiCall<
      { currentPassword: string; newPassword: string },
      ApiReponse<AuthTokens>
    >({
      url: '/auth/change-password',
      method: 'POST',
      data: payload,
    })
    if (!response?.success) throw new Error(response?.message)
    message.success(response.message)
    return response.data
  },
}

export default AuthService
