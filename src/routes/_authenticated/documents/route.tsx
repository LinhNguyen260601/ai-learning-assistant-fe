import { Outlet, createFileRoute, useLocation } from '@tanstack/react-router'
import Document from '@/pages/document'
import { DocumentCardSkeleton } from '@/pages/document/components'

export const Route = createFileRoute('/_authenticated/documents')({
  component: () => {
    const { pathname } = useLocation()
    if (pathname === '/documents') return <Document />
    return <Outlet />
  },
  pendingComponent: DocumentCardSkeleton,
})
