import ReactMarkdown from 'react-markdown'
import type { Components } from 'react-markdown'
import { cn } from '@/utils/cn'

/** AI-written text. Import it directly, not from `@/components`, so pages without it stay small */
const Markdown = ({
  children,
  className,
  components,
}: {
  children: string
  className?: string
  components?: Components
}) => (
  <div className={cn('markdown', className)}>
    <ReactMarkdown components={components}>{children}</ReactMarkdown>
  </div>
)

export default Markdown
