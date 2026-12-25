import { useQuery } from '@tanstack/react-query'
import { useNavigate, useParams, useSearch } from '@tanstack/react-router'
import { Tabs } from 'antd'
import { ArrowLeft } from 'lucide-react'
import { Suspense, lazy } from 'react'
import type { ReactNode } from 'react'
import type { DocumentTab } from '@/pages/document/core'
import type { Document } from '@/types'
import { LinkButton, StateMessage } from '@/components'
import { QUERY_KEY } from '@/constants'
import { useIsMobile } from '@/hooks'
import {
  AIActionSkeleton,
  DocumentNotReady,
  FlashCardLoading,
  PDFDocument,
} from '@/pages/document/components'
import DocumentDetailsSkeleton from '@/pages/document/components/DocumentDetailsSkeleton'
import QuizLoading from '@/pages/document/components/QuizLoading'
import {
  getActiveTab,
  getPageFromSearch,
  getStatusNotice,
  getStatusPollInterval,
} from '@/pages/document/core'
import { documentsService } from '@/services'

const Chat = lazy(() => import('@/pages/document/components/Chat'))
const AIAction = lazy(() => import('@/pages/document/components/AIAction'))
const FlashCard = lazy(() => import('@/pages/document/components/FlashCard'))
const Quizzes = lazy(() => import('@/pages/document/components/Quizzes'))

interface TabItem {
  key: DocumentTab
  label: string
  children: ReactNode
}

const STUDY_TABS: Array<TabItem> = [
  {
    key: 'chat',
    label: 'Chat',
    children: (
      <Suspense fallback={null}>
        <Chat />
      </Suspense>
    ),
  },
  {
    key: 'ai-actions',
    label: 'Summarize and explain',
    children: (
      <Suspense fallback={<AIActionSkeleton />}>
        <AIAction />
      </Suspense>
    ),
  },
  {
    key: 'flashcards',
    label: 'Flashcards',
    children: (
      <Suspense fallback={<FlashCardLoading />}>
        <FlashCard />
      </Suspense>
    ),
  },
  {
    key: 'quiz',
    label: 'Quizzes',
    children: (
      <Suspense fallback={<QuizLoading />}>
        <Quizzes />
      </Suspense>
    ),
  },
]

const getTabs = (
  document: Document,
  page: number | undefined,
): Array<TabItem> => {
  const notice = getStatusNotice(document)
  const readTab: TabItem = {
    key: 'content',
    label: 'Read',
    children: (
      <PDFDocument
        title={document.title}
        filePath={document.filePath}
        page={page}
      />
    ),
  }
  if (!notice) return [readTab, ...STUDY_TABS]

  // The study tools need the document's text; reading the PDF does not
  return [
    readTab,
    ...STUDY_TABS.map((tab) => ({
      ...tab,
      children: <DocumentNotReady documentId={document._id} notice={notice} />,
    })),
  ]
}

const DocumentDetails = () => {
  const navigate = useNavigate()
  const isMobile = useIsMobile(1024)
  const { id } = useParams({ from: '/_authenticated/documents/$id' })
  const search: { tab?: string; page?: number } = useSearch({
    from: '/_authenticated/documents/$id',
  })

  const { data: document, isPending } = useQuery<Document>({
    queryKey: [QUERY_KEY.DOCUMENT, id],
    queryFn: () => documentsService.getDocument(id),
    refetchInterval: ({ state }) =>
      getStatusPollInterval(state.data ? [state.data] : []),
  })

  if (isPending) return <DocumentDetailsSkeleton />

  if (!document) {
    return (
      <main className="p-4 sm:p-8">
        <StateMessage
          robot
          title="This document did not load"
          description="It may have been deleted, or the connection dropped."
          action={
            <LinkButton color="primary" variant="solid" to="/documents">
              Back to documents
            </LinkButton>
          }
        />
      </main>
    )
  }

  const page = getPageFromSearch(search.page)

  const handleTabChange = (tab: string) => {
    // Keeping the page keeps the reader's place in the PDF
    navigate({ to: '/documents/$id', params: { id }, search: { tab, page } })
  }

  const title = (
    <div className="flex min-w-0 items-center gap-2">
      <LinkButton
        variant="text"
        color="default"
        to="/documents"
        aria-label="Back to documents"
        icon={<ArrowLeft size={20} />}
        className="-ml-2 shrink-0"
      />
      <h1 className="truncate text-item" title={document.title}>
        {document.title}
      </h1>
    </div>
  )

  return (
    <main className="flex h-full flex-col">
      {/* antd sizes the tab strip as if the title shared its row, so only put it
          there when it does */}
      {isMobile && <div className="bg-white px-4 pt-3 sm:px-6">{title}</div>}
      <Tabs
        activeKey={getActiveTab(search.tab)}
        onChange={handleTabChange}
        items={getTabs(document, page)}
        tabBarExtraContent={isMobile ? undefined : { left: title }}
        className="min-h-0 flex-1 [&>div>div]:h-full"
        classNames={{
          header:
            'border-b border-line bg-white py-2 before:hidden lg:gap-6 lg:px-6 lg:py-3 lg:*:first:min-w-0 lg:*:first:flex-1 lg:*:nth-2:flex-none',
          item: 'rounded-control has-aria-selected:bg-primary-soft',
          indicator: 'hidden',
          content: 'h-full overflow-y-auto',
        }}
      />
    </main>
  )
}

export default DocumentDetails
