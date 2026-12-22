import SkeletonBlock from '@/components/SkeletonBlock'
import StudyPanel from '@/pages/dashboard/components/StudyPanel'

const DashboardSkeleton = () => (
  <main className="mx-auto max-w-6xl p-4 sm:p-8" aria-busy="true">
    <header className="flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-page-title">Dashboard</h1>
      <SkeletonBlock className="h-10 w-44" />
    </header>
    {/* Blocks match ResumePanel's lines, so the panel keeps its size */}
    <div className="mt-6">
      <StudyPanel>
        <SkeletonBlock className="h-7.5 w-64 max-w-full" />
        <SkeletonBlock className="mt-4 h-6.5 w-48 max-w-full" />
        <SkeletonBlock className="mt-1 h-5 w-32" />
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <SkeletonBlock className="h-12 w-48" />
          <SkeletonBlock className="h-6 w-38" />
        </div>
      </StudyPanel>
    </div>
    <SkeletonBlock className="mt-6 h-28 sm:h-16" />
    <SkeletonBlock className="mt-10 h-7 w-44" />
    <SkeletonBlock className="mt-4 h-60" />
  </main>
)

export default DashboardSkeleton
