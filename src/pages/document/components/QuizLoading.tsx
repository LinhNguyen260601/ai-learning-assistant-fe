import { SkeletonBlock } from '@/components'

const QuizLoading = () => (
  <div className="mx-auto max-w-6xl p-4 sm:p-8" aria-busy="true">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <SkeletonBlock className="h-8 w-40" />
      <SkeletonBlock className="h-10 w-40" />
    </div>
    <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {[1, 2, 3].map((key) => (
        <SkeletonBlock key={key} className="h-44" />
      ))}
    </div>
  </div>
)

export default QuizLoading
