import { createFileRoute, redirect } from '@tanstack/react-router'
import Login from '@/pages/auth/login'
import { getAuthToken } from '@/utils/auth'

export const Route = createFileRoute('/login')({
  beforeLoad: () => {
    const token = getAuthToken()
    if (token) {
      throw redirect({ to: '/', replace: true })
    }
  },
  component: Login,
})
