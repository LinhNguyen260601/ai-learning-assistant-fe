import { Avatar, Button, Dropdown } from 'antd'
import {
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  UserRound,
} from 'lucide-react'
import type { MenuProps } from 'antd'
import { useAuthStore } from '@/stores'

interface TopBarProps {
  isMobile: boolean
  collapsed: boolean
  onMenuButtonClick: () => void
  onLogoutClick: () => void
  onProfileClick: () => void
}

const TopBar = ({
  isMobile,
  collapsed,
  onMenuButtonClick,
  onLogoutClick,
  onProfileClick,
}: TopBarProps) => {
  const user = useAuthStore((state) => state.user)

  const menu: MenuProps = {
    items: [
      {
        key: 'profile',
        icon: <UserRound size={16} />,
        label: 'Profile',
        onClick: onProfileClick,
      },
      { type: 'divider' },
      {
        key: 'logout',
        icon: <LogOut size={16} />,
        label: 'Sign out',
        danger: true,
        onClick: onLogoutClick,
      },
    ],
  }

  const sidebarLabel = collapsed ? 'Expand sidebar' : 'Collapse sidebar'
  const SidebarIcon = collapsed ? PanelLeftOpen : PanelLeftClose
  const MenuIcon = isMobile ? Menu : SidebarIcon

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-line bg-white px-3 sm:px-5">
      <Button
        type="text"
        icon={<MenuIcon size={20} />}
        onClick={onMenuButtonClick}
        aria-label={isMobile ? 'Open menu' : sidebarLabel}
      />

      <Dropdown menu={menu} trigger={['click']} placement="bottomRight">
        <button
          type="button"
          className="flex cursor-pointer items-center gap-3 rounded-control px-2 py-1 text-left hover:bg-page"
          aria-label="User menu"
        >
          <Avatar
            src={user?.profileImage}
            icon={!user?.profileImage && <UserRound size={18} />}
            alt=""
            className="shrink-0 bg-primary-soft text-primary"
          />
          <span className="hidden min-w-0 flex-col sm:flex">
            <span className="max-w-48 truncate font-semibold">
              {user?.username || 'User'}
            </span>
            <span className="max-w-48 truncate text-small text-muted">
              {user?.email}
            </span>
          </span>
        </button>
      </Dropdown>
    </header>
  )
}

export default TopBar
