import { SkeletonBlock } from '@/components'

const DocumentDetailsSkeleton = () => (
  <main className="flex h-full flex-col" aria-busy="true">
    <div className="flex shrink-0 flex-col gap-3 border-b border-line bg-white px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
      <SkeletonBlock className="h-10 w-64" />
      <SkeletonBlock className="h-10 w-full lg:w-140" />
    </div>
    <div className="min-h-0 flex-1 p-4 sm:p-6">
      <SkeletonBlock className="h-full" />
    </div>
  </main>
)

export default DocumentDetailsSkeleton
