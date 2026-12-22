import { createLazyFileRoute } from '@tanstack/react-router'
import Register from '@/pages/auth/register'

export const Route = createLazyFileRoute('/register')({
  component: Register,
})
