import { Link } from '@tanstack/react-router'
import { BookOpen, FileText, LayoutDashboard, UserRound } from 'lucide-react'
import Logo from '@/components/Logo'
import { cn } from '@/utils'

const NAV_ITEMS = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/documents', icon: FileText, label: 'Documents' },
  { to: '/flashcards', icon: BookOpen, label: 'Flashcards' },
  { to: '/profile', icon: UserRound, label: 'Profile' },
] as const

interface SidebarNavProps {
  collapsed: boolean
  onNavigate?: () => void
}

export const SidebarNav = ({ collapsed, onNavigate }: SidebarNavProps) => (
  <nav aria-label="Main" className="p-3">
    <ul className="flex flex-col gap-1">
      {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
        <li key={to}>
          <Link
            to={to}
            onClick={onNavigate}
            title={collapsed ? label : undefined}
            className={cn(
              'flex h-11 items-center gap-3 rounded-control px-3 text-ink hover:bg-page',
              collapsed && 'justify-center',
            )}
            activeProps={{
              className:
                'bg-primary-soft font-semibold text-primary hover:bg-primary-soft',
            }}
          >
            <Icon size={20} className="shrink-0" aria-hidden="true" />
            <span className={cn(collapsed && 'sr-only')}>{label}</span>
          </Link>
        </li>
      ))}
    </ul>
  </nav>
)

const Sidebar = ({ collapsed }: { collapsed: boolean }) => (
  <aside
    className={cn(
      'shrink-0 overflow-y-auto border-r border-line bg-white transition-[width]',
      collapsed ? 'w-20' : 'w-58',
    )}
  >
    <div
      className={cn(
        'flex h-16 items-center px-5',
        collapsed && 'justify-center px-0',
      )}
    >
      <Logo variant="mark" className="size-11" />
    </div>
    <SidebarNav collapsed={collapsed} />
  </aside>
)

export default Sidebar
