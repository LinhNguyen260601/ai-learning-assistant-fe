import { fireEvent, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import FlashcardSetCard from '@/pages/document/components/FlashcardSetCard'
import { flashcardsService } from '@/services'
import { makeFlashcardSet } from '@/test/fixtures'
import { renderWithProviders } from '@/test/render'

it('opens a set for studying, but not from its delete menu', async () => {
  const open = vi.fn()
  const deleteSet = vi.spyOn(flashcardsService, 'deleteFlashcardSet')
  renderWithProviders(
    <ul>
      <FlashcardSetCard
        flashcardSet={makeFlashcardSet()}
        onCardClick={() => open}
        onEditClick={() => vi.fn()}
      />
    </ul>,
  )

  fireEvent.click(await screen.findByRole('button', { name: /^More options/ }))
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }))
  expect(await screen.findByRole('dialog')).toBeTruthy()
  expect(open).not.toHaveBeenCalled()
  expect(deleteSet).not.toHaveBeenCalled()

  fireEvent.click(screen.getByRole('button', { name: 'Study', hidden: true }))
  expect(open).toHaveBeenCalledTimes(1)
})

it('shows how many cards were reviewed', async () => {
  renderWithProviders(
    <FlashcardSetCard
      flashcardSet={makeFlashcardSet()}
      onCardClick={() => vi.fn()}
      onEditClick={() => vi.fn()}
    />,
  )
  expect(await screen.findByText('1 of 3 reviewed')).toBeTruthy()
  expect(
    screen.getByRole('progressbar', { name: 'Cards reviewed' }),
  ).toBeTruthy()
})
