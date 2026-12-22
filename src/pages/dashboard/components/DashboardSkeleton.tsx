import { SkeletonBlock } from '@/components'

const DashboardSkeleton = () => (
  <main className="mx-auto max-w-6xl p-4 sm:p-8" aria-busy="true">
    <header className="flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-page-title">Dashboard</h1>
      <SkeletonBlock className="h-10 w-44" />
    </header>
    <SkeletonBlock className="mt-6 h-96 rounded-panel sm:h-64" />
    <SkeletonBlock className="mt-6 h-24 sm:h-16" />
    <SkeletonBlock className="mt-10 h-7 w-44" />
    <SkeletonBlock className="mt-4 h-60" />
  </main>
)

export default DashboardSkeleton
