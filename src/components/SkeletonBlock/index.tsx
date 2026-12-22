import { cn } from '@/utils/cn'

/** Grey placeholder shown while content loads. Size it with `className` */
const SkeletonBlock = ({ className }: { className?: string }) => (
  <div
    aria-hidden="true"
    className={cn('animate-pulse rounded-control bg-line/50', className)}
  />
)

export default SkeletonBlock
