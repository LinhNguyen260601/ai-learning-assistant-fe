import { expect, it } from 'vitest'
import { formatCount } from '@/utils/format'

it('uses the singular only for one', () => {
  expect([0, 1, 2].map((count) => formatCount(count, 'card'))).toEqual([
    '0 cards',
    '1 card',
    '2 cards',
  ])
})
