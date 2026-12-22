import Logo from '@/components/Logo'
import SkeletonBlock from '@/components/SkeletonBlock'
import DashboardSkeleton from '@/pages/dashboard/components/DashboardSkeleton'

/** The app frame and dashboard while loading. Sizes match MainLayout, Sidebar and TopBar */
const DashboardScreen = () => (
  <div className="flex h-dvh overflow-hidden">
    <div className="hidden w-58 shrink-0 border-r border-line bg-white lg:block">
      <div className="flex h-16 items-center justify-center">
        <Logo variant="mark" className="size-11" />
      </div>
    </div>
    <div className="flex min-w-0 flex-1 flex-col">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-line bg-white px-3 sm:px-5">
        <SkeletonBlock className="size-10" />
        <SkeletonBlock className="size-10" />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <DashboardSkeleton />
      </div>
    </div>
  </div>
)

export default DashboardScreen
