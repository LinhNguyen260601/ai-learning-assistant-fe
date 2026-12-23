import { cleanup, configure } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// Lazily loaded parts can take over a second when the machine is busy
configure({ asyncUtilTimeout: 4000 })

// jsdom does not implement these browser features
window.matchMedia = (query: string) =>
  ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }) as MediaQueryList

window.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
}

window.scrollTo = () => {}
Element.prototype.scrollIntoView = () => {}

// jsdom logs "not implemented" when asked for a pseudo-element's style
const getComputedStyle = window.getComputedStyle.bind(window)
window.getComputedStyle = (element) => getComputedStyle(element)

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})
