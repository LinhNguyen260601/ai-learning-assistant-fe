import { SkeletonBlock } from '@/components'

const DocumentCardSkeleton = () => (
  <main className="mx-auto max-w-6xl p-4 sm:p-8" aria-busy="true">
    <header className="flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-page-title">Documents</h1>
      <SkeletonBlock className="h-10 w-44" />
    </header>
    <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {[1, 2, 3].map((key) => (
        <SkeletonBlock key={key} className="h-40" />
      ))}
    </div>
  </main>
)

export default DocumentCardSkeleton
