import { afterEach, expect, it } from 'vitest'
import { getContext } from '@/integrations/tanstack-query/root-provider'
import { useAuthStore } from '@/stores'

afterEach(() => useAuthStore.getState().clearSession())

it('forgets the previous person’s data when someone signs in', () => {
  const { queryClient } = getContext()
  useAuthStore.getState().setTokens({ token: 'a', refreshToken: 'a' })
  queryClient.setQueryData(['documents'], ['private'])

  // A refreshed token belongs to the same person
  useAuthStore.getState().setTokens({ token: 'a2', refreshToken: 'a2' })
  expect(queryClient.getQueryData(['documents'])).toEqual(['private'])

  useAuthStore.getState().clearSession()
  useAuthStore.getState().setTokens({ token: 'b', refreshToken: 'b' })
  expect(queryClient.getQueryData(['documents'])).toBeUndefined()
})
