import { clsx } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'
import type { ClassValue } from 'clsx'

// Without this, tailwind-merge reads our text sizes as colours and drops one of
// `text-item text-ink`
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ['page-title', 'section', 'item', 'body', 'small'],
      radius: ['panel', 'control'],
    },
  },
})

/**
 * Merge class names and return a string of class names
 * @param inputs - Class values to merge
 * @returns A string of class names
 */
export const cn = (...inputs: Array<ClassValue>) => twMerge(clsx(inputs))
