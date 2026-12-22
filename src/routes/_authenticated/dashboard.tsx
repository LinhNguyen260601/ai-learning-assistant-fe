import { createFileRoute } from '@tanstack/react-router'
import Dashboard from '@/pages/dashboard'
import { DashboardSkeleton } from '@/pages/dashboard/components'

export const Route = createFileRoute('/_authenticated/dashboard')({
  component: Dashboard,
  pendingComponent: DashboardSkeleton,
})
