import type { LucideIcon } from 'lucide-react'

interface SummaryCardProps {
  label: string
  value: number
  icon: LucideIcon
}

const SummaryCard = ({ label, value, icon: Icon }: SummaryCardProps) => (
  <li className="flex flex-col items-center gap-1 px-2 py-4 sm:flex-row sm:gap-3 sm:px-6">
    <Icon size={20} className="shrink-0 text-primary" aria-hidden="true" />
    <span className="text-section">{value}</span>
    <span className="text-small text-muted sm:text-body">{label}</span>
  </li>
)

export default SummaryCard
