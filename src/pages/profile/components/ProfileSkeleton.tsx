import { SkeletonBlock } from '@/components'

export const UserInfoFormSkeleton = () => (
  <section className="mt-6" aria-busy="true">
    <h2 className="text-section">Your details</h2>
    <SkeletonBlock className="mt-5 h-16 w-60" />
    <SkeletonBlock className="mt-6 h-18" />
    <SkeletonBlock className="mt-6 h-18" />
    <SkeletonBlock className="mt-6 h-10 w-36" />
  </section>
)

const ProfileSkeleton = () => (
  <main className="mx-auto max-w-160 p-4 sm:p-8">
    <h1 className="text-page-title">Profile</h1>
    <UserInfoFormSkeleton />
  </main>
)

export default ProfileSkeleton
