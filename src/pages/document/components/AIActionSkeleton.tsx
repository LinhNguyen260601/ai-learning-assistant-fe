import { SkeletonBlock } from '@/components'

const AIActionSkeleton = () => (
  <div className="mx-auto max-w-3xl p-4 sm:p-8" aria-busy="true">
    <SkeletonBlock className="h-32" />
    <SkeletonBlock className="mt-10 h-40" />
  </div>
)

export default AIActionSkeleton
