import type { ReactNode } from 'react'
import Robot from '@/components/Robot'

interface StateMessageProps {
  title: string
  description?: string
  action?: ReactNode
  robot?: boolean
  icon?: ReactNode
  /** Use 1 when the message is the whole page */
  headingLevel?: 1 | 2
}

/** Says what happened and what to do next, for empty and error states */
const StateMessage = ({
  title,
  description,
  action,
  robot = false,
  icon,
  headingLevel = 2,
}: StateMessageProps) => {
  const Heading = `h${headingLevel}` as const

  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-12 text-center">
      {robot && <Robot className="mb-6 h-44 w-auto" />}
      {icon && <div className="mb-4">{icon}</div>}
      <Heading
        className={headingLevel === 1 ? 'text-page-title' : 'text-section'}
      >
        {title}
      </Heading>
      {description && <p className="mt-2 text-muted">{description}</p>}
      {action && (
        <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>
      )}
    </div>
  )
}

export default StateMessage
