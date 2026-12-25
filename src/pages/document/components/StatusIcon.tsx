import { CircleAlert, LoaderCircle } from 'lucide-react'

interface StatusIconProps {
  isProcessing: boolean
  size: number
}

const StatusIcon = ({ isProcessing, size }: StatusIconProps) =>
  isProcessing ? (
    <LoaderCircle
      size={size}
      className="shrink-0 animate-spin text-primary motion-reduce:animate-none"
      aria-hidden="true"
    />
  ) : (
    <CircleAlert
      size={size}
      className="shrink-0 text-danger"
      aria-hidden="true"
    />
  )

export default StatusIcon
