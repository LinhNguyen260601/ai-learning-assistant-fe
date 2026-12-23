import { URL, fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import { devtools } from '@tanstack/devtools-vite'
import viteReact from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

import { tanstackRouter } from '@tanstack/router-plugin/vite'

// https://vitejs.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [
    // Only include devtools on the dev server, never in a build
    ...(command === 'serve' ? [devtools()] : []),
    tanstackRouter({
      target: 'react',
      autoCodeSplitting: true,
      codeSplittingOptions: {
        // Same as the plugin default, plus pendingComponent: without it the
        // loading skeletons end up in the main bundle
        defaultBehavior: [
          ['component'],
          ['pendingComponent'],
          ['errorComponent'],
          ['notFoundComponent'],
        ],
      },
    }),
    viteReact({
      babel: {
        plugins: ['babel-plugin-react-compiler'],
      },
    }),
    tailwindcss(),
  ],
  define: {
    // True only on the dev server, so devtools never ship in a build,
    // even if NODE_ENV is misconfigured on the build machine.
    __ENABLE_DEVTOOLS__: JSON.stringify(command === 'serve'),
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    testTimeout: 15000,
  },
  build: {
    chunkSizeWarningLimit: 1000,
    minify: 'esbuild',
    cssMinify: 'esbuild',
    cssCodeSplit: true,
    sourcemap: false,
    // Read and then removed by scripts/prerender.mjs
    manifest: true,
    target: 'esnext',
    modulePreload: {
      polyfill: false,
    },
  },
  optimizeDeps: {
    include: ['antd', 'react', 'react-dom'],
    exclude: ['@tanstack/react-devtools', '@tanstack/react-router-devtools'],
  },
}))
