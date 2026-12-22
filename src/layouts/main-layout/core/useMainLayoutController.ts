import { useNavigate } from '@tanstack/react-router'
import { useIsMobile, useToggle } from '@/hooks'
import { useAuthStore } from '@/stores'

export const useMainLayoutController = () => {
  const navigate = useNavigate()
  const isMobile = useIsMobile(1024)
  const logout = useAuthStore((state) => state.logout)

  const { value: collapsed, toggle: toggleCollapsed } = useToggle(false)
  const {
    value: isDrawerOpen,
    open: openDrawer,
    close: closeDrawer,
  } = useToggle(false)

  const handleProfileClick = () => {
    navigate({ to: '/profile', replace: true })
  }

  const handleLogoutClick = () => {
    logout()
    navigate({ to: '/login', replace: true })
  }

  return {
    isMobile,
    collapsed,
    isDrawerOpen: isMobile && isDrawerOpen,
    closeDrawer,
    handleMenuButtonClick: isMobile ? openDrawer : toggleCollapsed,
    handleLogoutClick,
    handleProfileClick,
  }
}
