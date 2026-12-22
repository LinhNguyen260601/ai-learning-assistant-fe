import { expect, it } from 'vitest'
import { cn } from '@/utils/cn'

it('keeps a text size next to a text colour', () => {
  expect(cn('text-item text-ink')).toBe('text-item text-ink')
})

it('lets a later text size or radius win', () => {
  expect(cn('text-item', 'text-small')).toBe('text-small')
  expect(cn('rounded-control', 'rounded-panel')).toBe('rounded-panel')
})
