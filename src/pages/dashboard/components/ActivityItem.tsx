import { Link } from '@tanstack/react-router'
import { ClipboardCheck, FileText } from 'lucide-react'
import type { ActivityItemProps } from '@/pages/dashboard/core'
import { formatRelativeTime } from '@/utils'

const ActivityItem = ({ item }: { item: ActivityItemProps }) => {
  const isDocument = item.type === 'document'
  const Icon = isDocument ? FileText : ClipboardCheck

  return (
    <li>
      <Link
        to="/documents/$id"
        params={{ id: item.documentId }}
        search={{ tab: isDocument ? 'content' : 'quiz' }}
        className="flex items-center gap-4 px-4 py-3 text-ink -outline-offset-2 hover:bg-page"
      >
        <Icon size={20} className="shrink-0 text-primary" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate">
          {isDocument ? 'Opened' : 'Took quiz:'} {item.title}
        </span>
        {item.date && (
          <span className="shrink-0 text-small text-muted">
            {formatRelativeTime(item.date)}
          </span>
        )}
      </Link>
    </li>
  )
}

export default ActivityItem
