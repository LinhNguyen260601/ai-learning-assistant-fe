import { SkeletonBlock } from '@/components'

const FlashcardsLoading = () => (
  <main className="mx-auto max-w-6xl p-4 sm:p-8" aria-busy="true">
    <h1 className="text-page-title">Flashcards</h1>
    <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {[1, 2, 3].map((key) => (
        <SkeletonBlock key={key} className="h-52" />
      ))}
    </div>
  </main>
)

export default FlashcardsLoading
