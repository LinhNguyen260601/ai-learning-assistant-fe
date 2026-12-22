import { SkeletonBlock } from '@/components'

const QuizTakingSkeleton = () => (
  <main className="mx-auto max-w-3xl p-4 sm:p-8" aria-busy="true">
    <SkeletonBlock className="h-10 w-2/3" />
    <SkeletonBlock className="mt-6 h-6" />
    <SkeletonBlock className="mt-8 h-8 w-4/5" />
    <div className="mt-6 flex flex-col gap-3">
      {[1, 2, 3, 4].map((key) => (
        <SkeletonBlock key={key} className="h-14" />
      ))}
    </div>
  </main>
)

export default QuizTakingSkeleton
