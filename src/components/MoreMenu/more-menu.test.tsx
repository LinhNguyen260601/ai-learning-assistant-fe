import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import MoreMenu from '@/components/MoreMenu'

it('deletes without triggering the card around it', async () => {
  const onDelete = vi.fn()
  const onCardClick = vi.fn()
  render(
    <div onClick={onCardClick}>
      <MoreMenu label="More options for Biology" onDelete={onDelete} />
    </div>,
  )
  fireEvent.click(
    screen.getByRole('button', { name: 'More options for Biology' }),
  )
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }))
  expect(onDelete).toHaveBeenCalledTimes(1)
  expect(onCardClick).not.toHaveBeenCalled()
})
