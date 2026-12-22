import { Outlet } from '@tanstack/react-router'
import { Drawer } from 'antd'
import Logo from '@/components/Logo'
import { Sidebar, TopBar } from '@/layouts/main-layout/components'
import { SidebarNav } from '@/layouts/main-layout/components/Sidebar'
import { useMainLayoutController } from '@/layouts/main-layout/core'

const MainLayout = () => {
  const {
    isMobile,
    collapsed,
    isDrawerOpen,
    closeDrawer,
    handleMenuButtonClick,
    handleLogoutClick,
    handleProfileClick,
  } = useMainLayoutController()

  return (
    <div className="flex h-dvh overflow-hidden">
      {isMobile ? (
        <Drawer
          open={isDrawerOpen}
          onClose={closeDrawer}
          placement="left"
          size={280}
          title={<Logo variant="mark" className="mx-auto size-11" />}
          classNames={{ body: 'p-0', title: 'pr-9', wrapper: 'shadow-none' }}
        >
          <SidebarNav collapsed={false} onNavigate={closeDrawer} />
        </Drawer>
      ) : (
        <Sidebar collapsed={collapsed} />
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          isMobile={isMobile}
          collapsed={collapsed}
          onMenuButtonClick={handleMenuButtonClick}
          onLogoutClick={handleLogoutClick}
          onProfileClick={handleProfileClick}
        />
        <div className="min-h-0 flex-1 overflow-y-auto">
          <Outlet />
        </div>
      </div>
    </div>
  )
}

export default MainLayout
