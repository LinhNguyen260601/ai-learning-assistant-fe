import { readFileSync } from 'node:fs'
import { render, screen, waitFor } from '@testing-library/react'
import { Button, theme as antdTheme, message } from 'antd'
import { afterAll, describe, expect, it } from 'vitest'
import { AntdConfigProvider } from '@/integrations/antd/root-provider'
import { theme } from '@/integrations/antd/theme'
import { tokens } from '@/integrations/antd/tokens'

const css = readFileSync('src/styles.css', 'utf8')

const cssVariable = (name: string) =>
  css
    .match(new RegExp(`--${name}:\\s*([^;]+);`))?.[1]
    .trim()
    .toLowerCase()

const hasLayeredStyle = (selector: string) =>
  [...document.querySelectorAll('style')].some(
    ({ textContent }) =>
      textContent.includes(selector) && textContent.includes('@layer antd'),
  )

describe('design values', () => {
  it.each([
    ['color-ink', tokens.ink],
    ['color-muted', tokens.muted],
    ['color-primary', tokens.primary],
    ['color-primary-soft', tokens.primarySoft],
    ['color-page', tokens.page],
    ['color-line', tokens.line],
    ['color-danger', tokens.danger],
    ['radius-panel', `${tokens.radiusPanel}px`],
    ['radius-control', `${tokens.radiusControl}px`],
    ['text-body', `${tokens.fontSize}px`],
  ])('CSS --%s matches the antd token', (name, value) => {
    expect(cssVariable(name)).toBe(value.toLowerCase())
  })
})

it('gives antd controls the same focus ring as the rest of the app', () => {
  const { lineWidthFocus, colorPrimaryBorder } = antdTheme.getDesignToken(theme)
  expect(css).toContain('outline: 2px solid var(--color-primary)')
  expect(lineWidthFocus).toBe(2)
  expect(colorPrimaryBorder.toLowerCase()).toBe(tokens.primary.toLowerCase())
})

describe('style layers', () => {
  // Messages left on screen would still be rendering when the test
  // environment closes
  afterAll(async () => {
    message.destroy()
    await waitFor(() => expect(screen.queryByText('Saved')).toBeNull())
    await new Promise((resolve) => setTimeout(resolve, 50))
  })

  it('puts antd below Tailwind utilities', () => {
    const order = css.indexOf(
      '@layer theme, base, antd, components, utilities;',
    )
    expect(order).toBeGreaterThanOrEqual(0)
    expect(order).toBeLessThan(css.indexOf("@import 'tailwindcss'"))
  })

  it('writes component styles into the antd layer', () => {
    render(
      <AntdConfigProvider>
        <Button>Go</Button>
      </AntdConfigProvider>,
    )
    expect(hasLayeredStyle('.ant-btn')).toBe(true)
  })

  it('writes static message styles into the antd layer', async () => {
    message.success('Saved')
    await screen.findByText('Saved')
    expect(hasLayeredStyle('.ant-message')).toBe(true)
  })

  it('keeps the icon colours of static messages', async () => {
    message.success('Saved')
    await screen.findAllByText('Saved')
    // Outside the layer, `.anticon { color: inherit }` beats every icon colour
    const unlayeredIconStyles = [...document.querySelectorAll('style')].filter(
      ({ textContent }) =>
        textContent.includes('.anticon{') &&
        !textContent.includes('@layer antd'),
    )
    expect(unlayeredIconStyles).toEqual([])
  })
})
