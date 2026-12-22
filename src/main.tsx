import { StrictMode, lazy } from 'react'
import ReactDOM from 'react-dom/client'
import { RouterProvider, createRouter } from '@tanstack/react-router'

import * as TanStackQueryProvider from './integrations/tanstack-query/root-provider.tsx'

// Import the generated route tree
import { routeTree } from './routeTree.gen'

import reportWebVitals from './reportWebVitals.ts'
import type { MyRouterContext } from '@/routes/__root.tsx'
import { AntdConfigProvider } from '@/integrations/antd/root-provider.tsx'
import './styles.css'
import useAuthStore from '@/stores/useAuthStore.ts'

// Lazy load error components as they're not on the critical path
const Error = lazy(() => import('@/pages/error'))
const NotFound = lazy(() => import('@/pages/not-found'))

const TanStackQueryProviderContext = TanStackQueryProvider.getContext()
const router = createRouter({
  routeTree,
  context: {
    ...TanStackQueryProviderContext,
    auth: useAuthStore.getState(),
  },
  defaultPreload: 'intent',
  scrollRestoration: true,
  defaultStructuralSharing: true,
  defaultPreloadStaleTime: 0,
  defaultErrorComponent: Error,
  defaultNotFoundComponent: NotFound,
})

// Register the router instance for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

const rootElement = document.getElementById('app')

const renderApp = () => {
  if (!rootElement) return

  const routerContext: Partial<MyRouterContext> = {
    auth: useAuthStore.getState(),
  }

  ReactDOM.createRoot(rootElement).render(
    <StrictMode>
      <TanStackQueryProvider.Provider {...TanStackQueryProviderContext}>
        <AntdConfigProvider>
          <RouterProvider router={router} context={routerContext} />
        </AntdConfigProvider>
      </TanStackQueryProvider.Provider>
    </StrictMode>,
  )
}

if (rootElement?.hasChildNodes()) {
  // Pages with a first screen in their HTML (see src/prerender) keep it until
  // their code has loaded; rendering earlier would blank the page. Do not use a
  // top-level `await` here: page chunks import from this file, so both would
  // wait for each other forever.
  router.load().then(renderApp, renderApp)
} else {
  renderApp()
}

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals()
