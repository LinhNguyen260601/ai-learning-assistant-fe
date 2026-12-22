import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
  Outlet,
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from '@tanstack/react-router'
import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { AntdConfigProvider } from '@/integrations/antd/root-provider'

const AUTHENTICATED = '/_authenticated'

interface RenderOptions {
  /** Route the element is shown at. Start with `/_authenticated` to get the app's real route ids */
  path?: string
  initialEntry?: string
  queryClient?: QueryClient
}

/** Renders an element inside the router, query client and theme that pages rely on */
export const renderWithProviders = (
  ui: ReactElement,
  {
    path = '/',
    initialEntry = '/',
    queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    }),
  }: RenderOptions = {},
) => {
  const rootRoute = createRootRoute({ component: Outlet })
  const isAuthenticated = path.startsWith(AUTHENTICATED)
  const layoutRoute = createRoute({
    getParentRoute: () => rootRoute,
    id: '_authenticated',
    component: Outlet,
  })
  const pageRoute = createRoute({
    getParentRoute: () => (isAuthenticated ? layoutRoute : rootRoute) as any,
    path: isAuthenticated ? path.slice(AUTHENTICATED.length) : path,
    component: () => ui,
  })
  const catchAllRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '$',
    component: () => null,
  })

  const router = createRouter({
    routeTree: rootRoute.addChildren(
      isAuthenticated
        ? [layoutRoute.addChildren([pageRoute as any]), catchAllRoute]
        : [pageRoute as any, catchAllRoute],
    ),
    history: createMemoryHistory({ initialEntries: [initialEntry] }),
  })

  const result = render(
    <QueryClientProvider client={queryClient}>
      <AntdConfigProvider>
        <RouterProvider router={router as any} />
      </AntdConfigProvider>
    </QueryClientProvider>,
  )

  return { ...result, queryClient, router }
}
