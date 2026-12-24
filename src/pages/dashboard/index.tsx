import { useQuery } from '@tanstack/react-query'
import { Button } from 'antd'
import { BookOpen, ClipboardCheck, FileText, Plus } from 'lucide-react'
import { Suspense, lazy } from 'react'
import { StateMessage } from '@/components'
import { QUERY_KEY } from '@/constants'
import { useToggle } from '@/hooks'
import {
  ActivityItem,
  DashboardSkeleton,
  FirstUploadPanel,
  ResumePanel,
  SummaryCard,
  TodayPanel,
} from '@/pages/dashboard/components'
import { getLatestDocument, toRecentActivity } from '@/pages/dashboard/core'
import { dashboardService } from '@/services'

const UploadDocumentModal = lazy(
  () => import('@/pages/document/components/UploadDocumentModal'),
)

const Dashboard = () => {
  const { value: isUploadOpen, open, close } = useToggle(false)
  const { data, isPending, refetch } = useQuery({
    queryKey: [QUERY_KEY.DASHBOARD],
    queryFn: () => dashboardService.getDashboard(),
    // Opening, adding or deleting a document changes this page
    refetchOnMount: 'always',
  })

  if (isPending) return <DashboardSkeleton />

  if (!data) {
    return (
      <main className="p-4 sm:p-8">
        <h1 className="sr-only">Dashboard</h1>
        <StateMessage
          title="Your dashboard did not load"
          description="Check your connection, then try again."
          action={
            <Button type="primary" onClick={() => refetch()}>
              Try again
            </Button>
          }
        />
      </main>
    )
  }

  const { overview, recentActivity } = data
  const latestDocument = getLatestDocument(recentActivity.documents)
  const activity = toRecentActivity(recentActivity)

  return (
    <main className="mx-auto max-w-6xl p-4 sm:p-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-page-title">Dashboard</h1>
        <Button icon={<Plus size={18} />} onClick={open}>
          Upload document
        </Button>
      </header>

      <div className="mt-6">
        {latestDocument && <ResumePanel document={latestDocument} />}
        {!latestDocument && overview.totalDocuments === 0 && (
          <FirstUploadPanel onUpload={open} />
        )}
      </div>

      {overview.totalFlashcards > 0 && (
        <div className="mt-6">
          <TodayPanel
            dueCount={overview.dueFlashcards}
            streak={overview.studyStreak}
          />
        </div>
      )}

      <ul className="mt-6 grid grid-cols-3 divide-x divide-line rounded-control border border-line bg-white">
        <SummaryCard
          label="Documents"
          value={overview.totalDocuments}
          icon={FileText}
        />
        <SummaryCard
          label="Flashcards"
          value={overview.totalFlashcards}
          icon={BookOpen}
        />
        <SummaryCard
          label="Quizzes"
          value={overview.totalQuizzes}
          icon={ClipboardCheck}
        />
      </ul>

      <section className="mt-10">
        <h2 className="text-section">Recent activity</h2>
        {activity.length > 0 ? (
          <ul className="mt-4 divide-y divide-line overflow-hidden rounded-control border border-line bg-white">
            {activity.map((item) => (
              <ActivityItem key={`${item.type}-${item.id}`} item={item} />
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-muted">
            Documents you open and quizzes you take will show up here.
          </p>
        )}
      </section>

      <Suspense fallback={null}>
        <UploadDocumentModal open={isUploadOpen} onCancel={close} />
      </Suspense>
    </main>
  )
}

export default Dashboard
