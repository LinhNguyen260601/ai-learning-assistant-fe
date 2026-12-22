import { createFileRoute } from '@tanstack/react-router'
import Profile from '@/pages/profile'
import { ProfileSkeleton } from '@/pages/profile/components'

export const Route = createFileRoute('/_authenticated/profile')({
  component: Profile,
  pendingComponent: ProfileSkeleton,
})
