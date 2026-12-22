import { existsSync } from 'node:fs'
import { expect, it } from 'vitest'
import vercel from '../../vercel.json'
import { screens } from '@/prerender'

it.each(screens)(
  'the $path screen has one heading, real routes and a rewrite',
  ({ path, routes, html }) => {
    expect(html.match(/<h1/g)).toHaveLength(1)
    routes.forEach((route) => expect(existsSync(route)).toBe(true))
    const rewrite = vercel.rewrites.findIndex(
      ({ source }) => source === `/${path}`,
    )
    expect(vercel.rewrites[rewrite].destination).toBe(`/${path}.html`)
    // The catch-all must come last, or it would win
    expect(rewrite).toBeLessThan(vercel.rewrites.length - 1)
  },
)
