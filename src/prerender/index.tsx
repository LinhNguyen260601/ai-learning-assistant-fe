import { renderToStaticMarkup } from 'react-dom/server'
import { LOGIN_COPY, REGISTER_COPY } from '@/pages/auth/copy'
import AuthScreen from '@/prerender/AuthScreen'
import DashboardScreen from '@/prerender/DashboardScreen'

/**
 * First screens that `scripts/prerender.mjs` writes into the HTML, so people see
 * the page before React has loaded. `main.tsx` replaces them once it is ready.
 */
export const screens = [
  {
    path: 'login',
    routes: ['src/routes/login.tsx'],
    // Signed-in visitors are sent to the dashboard, so they skip this screen
    showWhenSignedIn: false,
    html: renderToStaticMarkup(
      <AuthScreen {...LOGIN_COPY} labels={['Email', 'Password']} />,
    ),
  },
  {
    path: 'register',
    routes: ['src/routes/register.tsx'],
    showWhenSignedIn: null,
    html: renderToStaticMarkup(
      <AuthScreen
        {...REGISTER_COPY}
        labels={['Username', 'Email', 'Password']}
      />,
    ),
  },
  {
    path: 'dashboard',
    routes: [
      'src/routes/_authenticated.tsx',
      'src/routes/_authenticated/dashboard.tsx',
    ],
    showWhenSignedIn: true,
    html: renderToStaticMarkup(<DashboardScreen />),
  },
]
