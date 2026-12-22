import { Link } from '@tanstack/react-router'
import { Button } from 'antd'
import type { ReactNode } from 'react'
import type { Document } from '@/types'
import { LinkButton, Robot } from '@/components'
import { formatRelativeTime } from '@/utils'

const Panel = ({ children }: { children: ReactNode }) => (
  <section className="flex flex-col overflow-hidden rounded-panel bg-primary-soft sm:flex-row sm:justify-between">
    <div className="min-w-0 p-6 sm:p-8">{children}</div>
    <Robot className="h-40 w-auto shrink-0 self-center sm:mt-8 sm:mr-8 sm:h-56 sm:self-end" />
  </section>
)

export const ResumePanel = ({ document }: { document: Document }) => {
  const params = { id: document._id }
  const linkClass = 'font-semibold text-primary underline underline-offset-4'

  return (
    <Panel>
      <h2 className="text-section">Pick up where you left off</h2>
      <p className="mt-4 line-clamp-2 text-item">{document.title}</p>
      <p className="mt-1 text-small text-muted">
        Opened{' '}
        {formatRelativeTime(new Date(document.lastAccessed)).toLowerCase()}
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <LinkButton
          color="primary"
          variant="solid"
          size="large"
          to="/documents/$id"
          params={params}
          search={{ tab: 'content' }}
        >
          Continue studying
        </LinkButton>
        <div className="flex gap-6">
          <Link
            to="/documents/$id"
            params={params}
            search={{ tab: 'flashcards' }}
            className={linkClass}
          >
            Flashcards
          </Link>
          <Link
            to="/documents/$id"
            params={params}
            search={{ tab: 'quiz' }}
            className={linkClass}
          >
            Quizzes
          </Link>
        </div>
      </div>
    </Panel>
  )
}

export const FirstUploadPanel = ({ onUpload }: { onUpload: () => void }) => (
  <Panel>
    <h2 className="text-section">Upload your first document</h2>
    <p className="mt-2 max-w-md">
      Add a PDF and you can read it, ask questions about it, and make flashcards
      and quizzes from it.
    </p>
    <Button type="primary" size="large" className="mt-6" onClick={onUpload}>
      Choose a PDF
    </Button>
  </Panel>
)
