import { fireEvent, screen, waitFor } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { getActiveTab } from '@/pages/document/core'
import DocumentDetails from '@/pages/document/document-details'
import { documentsService } from '@/services'
import { makeDocument } from '@/test/fixtures'
import { renderWithProviders } from '@/test/render'

const getDocument = vi.spyOn(documentsService, 'getDocument')

const route = {
  path: '/_authenticated/documents/$id',
  initialEntry: '/documents/d1',
}

it('falls back to reading when the tab in the URL is missing or unknown', () => {
  expect(getActiveTab(undefined)).toBe('content')
  expect(getActiveTab('nonsense')).toBe('content')
  expect(getActiveTab('quiz')).toBe('quiz')
})

it('goes from loading to the document and its tabs', async () => {
  getDocument.mockResolvedValue(makeDocument())
  renderWithProviders(<DocumentDetails />, route)
  expect(
    await screen.findByRole('heading', { level: 1, name: 'Biology' }),
  ).toBeTruthy()
  expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
    'Read',
    'Chat',
    'Summarize and explain',
    'Flashcards',
    'Quizzes',
  ])
})

it('keeps the tab in the URL', async () => {
  getDocument.mockResolvedValue(makeDocument())
  const { router } = renderWithProviders(<DocumentDetails />, route)
  fireEvent.click(
    await screen.findByRole('tab', { name: 'Summarize and explain' }),
  )
  await waitFor(() =>
    expect(router.state.location.search).toEqual({ tab: 'ai-actions' }),
  )
  expect(router.state.location.pathname).toBe('/documents/d1')
})

it('leads back to the list when the document is missing', async () => {
  getDocument.mockRejectedValue(new Error('not found'))
  renderWithProviders(<DocumentDetails />, route)
  const link = await screen.findByRole('link', { name: 'Back to documents' })
  expect(link.getAttribute('href')).toBe('/documents')
})
