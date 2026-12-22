import type { ReactNode } from 'react'
import Robot from '@/components/Robot'

interface StateMessageProps {
  title: string
  description?: string
  action?: ReactNode
  robot?: boolean
}

/** Says what happened and what to do next, for empty and error states */
const StateMessage = ({
  title,
  description,
  action,
  robot = false,
}: StateMessageProps) => (
  <div className="mx-auto flex max-w-md flex-col items-center px-4 py-12 text-center">
    {robot && <Robot className="mb-6 h-44 w-auto" />}
    <h2 className="text-section">{title}</h2>
    {description && <p className="mt-2 text-muted">{description}</p>}
    {action && (
      <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>
    )}
  </div>
)

export default StateMessage
