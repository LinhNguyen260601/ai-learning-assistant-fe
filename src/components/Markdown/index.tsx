import ReactMarkdown from 'react-markdown'
import { cn } from '@/utils/cn'

/** AI-written text. Import it directly, not from `@/components`, so pages without it stay small */
const Markdown = ({
  children,
  className,
}: {
  children: string
  className?: string
}) => (
  <div className={cn('markdown', className)}>
    <ReactMarkdown>{children}</ReactMarkdown>
  </div>
)

export default Markdown
