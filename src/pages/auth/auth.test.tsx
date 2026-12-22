import { screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import Login from '@/pages/auth/login'
import Register from '@/pages/auth/register'
import ErrorPage from '@/pages/error'
import NotFound from '@/pages/not-found'
import Profile from '@/pages/profile'
import { authService } from '@/services'
import { renderWithProviders } from '@/test/render'

vi.spyOn(authService, 'getMe').mockResolvedValue({
  username: 'linh',
  email: 'student@example.com',
})

it.each([
  ['Welcome back', <Login />],
  ['Create your account', <Register />],
  ['Page not found', <NotFound />],
  ['Something went wrong', <ErrorPage />],
  ['Profile', <Profile />],
])('"%s" is the one main heading of its page', async (name, page) => {
  renderWithProviders(page)
  expect(await screen.findByRole('heading', { level: 1, name })).toBeTruthy()
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
})

it('not found leads back to the dashboard', async () => {
  renderWithProviders(<NotFound />)
  const link = await screen.findByRole('link', { name: 'Back to dashboard' })
  expect(link.getAttribute('href')).toBe('/dashboard')
})

it('an error can be retried', async () => {
  renderWithProviders(<ErrorPage />)
  expect(await screen.findByRole('button', { name: 'Try again' })).toBeTruthy()
})

it('sign in and register lead to each other', async () => {
  renderWithProviders(<Login />)
  const register = await screen.findByRole('link', {
    name: 'Create an account',
  })
  expect(register.getAttribute('href')).toBe('/register')
  renderWithProviders(<Register />)
  const signIn = await screen.findByRole('link', { name: 'Sign in' })
  expect(signIn.getAttribute('href')).toBe('/login')
})
