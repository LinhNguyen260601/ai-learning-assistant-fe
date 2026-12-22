import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AuthTokens, User } from '@/types'

/** Loaded on first use: it brings in the API client, which the sign-in page does not need to show itself */
export const loadAuthService = () =>
  import('@/services/auth').then((module) => module.default)

interface AuthStore {
  user: Omit<User, 'password'> | null
  setUser: (user: Omit<User, 'password'> | null) => void
  token: string | null
  refreshToken: string | null
  setToken: (token: string | null) => void
  setTokens: (tokens: AuthTokens) => void
  login: (payload: Pick<User, 'email' | 'password'>) => Promise<void>
  register: (
    payload: Pick<User, 'username' | 'email' | 'password'>,
  ) => Promise<void>
  logout: () => void
  /** Clears the session locally, without calling the API. */
  clearSession: () => void
  isAuthenticated: boolean
}

const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => {
      return {
        user: null,
        setUser: (user) => set({ user }),
        token: null,
        refreshToken: null,
        setToken: (token) => set({ token }),
        setTokens: ({ token, refreshToken }) => set({ token, refreshToken }),
        register: async (
          payload: Pick<User, 'username' | 'email' | 'password'>,
        ) => {
          const authService = await loadAuthService()
          const { user, token, refreshToken } =
            await authService.register(payload)
          set({ user, token, refreshToken })
        },
        login: async (payload: Pick<User, 'email' | 'password'>) => {
          const authService = await loadAuthService()
          const { user, token, refreshToken } = await authService.login(payload)
          set({ user, token, refreshToken })
        },
        logout: () => {
          const { refreshToken } = get()
          // Revoke the session on the server; logging out locally must not
          // wait for (or fail because of) the network.
          if (refreshToken)
            loadAuthService()
              .then((authService) => authService.logout(refreshToken))
              .catch(() => {})
          set({ user: null, token: null, refreshToken: null })
        },
        clearSession: () =>
          set({ user: null, token: null, refreshToken: null }),
        get isAuthenticated() {
          try {
            const state = get()
            return !!state.token
          } catch {
            return false
          }
        },
      }
    },
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        refreshToken: state.refreshToken,
      }),
      onRehydrateStorage: () => (_state, error) => {
        if (error) {
          console.error('Error rehydrating auth store:', error)
          return
        }
      },
    },
  ),
)

export default useAuthStore
