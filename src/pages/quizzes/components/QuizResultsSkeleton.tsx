import { SkeletonBlock } from '@/components'

const QuizResultsSkeleton = () => (
  <main className="mx-auto max-w-3xl p-4 sm:p-8" aria-busy="true">
    <SkeletonBlock className="h-10 w-40" />
    <SkeletonBlock className="mt-3 h-10 w-2/3" />
    <SkeletonBlock className="mt-6 h-24 w-48" />
    <SkeletonBlock className="mt-10 h-72" />
  </main>
)

export default QuizResultsSkeleton
