import { fireEvent, screen, waitFor } from '@testing-library/react'
import { AxiosError } from 'axios'
import { beforeAll, beforeEach, expect, it, vi } from 'vitest'
import { getActiveTab } from '@/pages/document/core'
import DocumentDetails from '@/pages/document/document-details'
import { aiService, documentsService } from '@/services'
import { makeDocument } from '@/test/fixtures'
import { renderWithProviders } from '@/test/render'
import { DocumentStatus } from '@/types'

const getDocument = vi.spyOn(documentsService, 'getDocument')
const retryDocument = vi.spyOn(documentsService, 'retryDocument')
vi.spyOn(aiService, 'getChatHistory').mockResolvedValue([])

// Loading the chat for the first time can take longer than a test may
beforeAll(() => import('@/pages/document/components/Chat'), 30_000)

beforeEach(() => {
  getDocument.mockReset()
})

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

const processing = makeDocument({ status: DocumentStatus.PROCESSING })
const openTab = (tab: string) =>
  renderWithProviders(<DocumentDetails />, {
    ...route,
    initialEntry: `/documents/d1?tab=${tab}`,
  })

it('opens the chat by itself when the PDF is ready', async () => {
  getDocument
    .mockResolvedValueOnce(processing)
    .mockResolvedValue(makeDocument())
  openTab('chat')
  await screen.findByRole('heading', { name: 'Still reading this PDF' })
  expect(screen.queryByRole('textbox')).toBeNull()
  await screen.findByRole('textbox', undefined, { timeout: 15_000 })
  expect(screen.queryByText('Still reading this PDF')).toBeNull()
  expect(screen.getByText('Biology is ready')).toBeTruthy()
}, 20_000)

it('lets the student read while the PDF is processing', async () => {
  getDocument.mockResolvedValue(processing)
  const { container } = openTab('content')
  await screen.findByRole('heading', { level: 1, name: 'Biology' })
  expect(container.querySelector('iframe')?.src).toContain('biology.pdf')
  expect(screen.queryByText('Still reading this PDF')).toBeNull()
})

it('keeps the document on the page when a status check fails', async () => {
  getDocument
    .mockResolvedValueOnce(processing)
    .mockRejectedValue(new Error('offline'))
  openTab('chat')
  await screen.findByRole('heading', { name: 'Still reading this PDF' })
  await waitFor(() => expect(getDocument).toHaveBeenCalledTimes(2), {
    timeout: 15_000,
  })
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Biology')
}, 20_000)

it('says so when the document is deleted while it is processing', async () => {
  getDocument.mockResolvedValueOnce(processing).mockRejectedValue(
    new AxiosError('gone', undefined, undefined, undefined, {
      status: 404,
    } as never),
  )
  openTab('chat')
  await screen.findByRole('heading', { name: 'Still reading this PDF' })
  await screen.findByRole(
    'heading',
    { name: 'This document did not load' },
    { timeout: 15_000 },
  )
  // Longer than the time between two checks
  await new Promise((resolve) => setTimeout(resolve, 3500))
  expect(getDocument).toHaveBeenCalledTimes(2)
}, 20_000)

it('reads a PDF again from a closed tab', async () => {
  getDocument
    .mockResolvedValueOnce(
      makeDocument({
        status: DocumentStatus.FAILED,
        failureReason: 'unreadable',
      }),
    )
    .mockResolvedValue(processing)
  retryDocument.mockResolvedValue(undefined)
  openTab('quiz')
  await screen.findByRole('heading', { name: 'This PDF could not be read' })
  const button = screen.getByRole('button', { name: 'Try again' })
  button.focus()
  fireEvent.click(button)
  await screen.findByRole('heading', { name: 'Still reading this PDF' })
  // The button is gone, so a keyboard user must land somewhere in the tab
  expect(document.activeElement).toBe(screen.getByRole('tabpanel'))
  expect(retryDocument.mock.calls[0][0]).toBe('d1')
})

it('does not offer a retry when the PDF has no text', async () => {
  getDocument.mockResolvedValue(
    makeDocument({ status: DocumentStatus.FAILED, failureReason: 'no_text' }),
  )
  openTab('flashcards')
  await screen.findByRole('heading', { name: 'This PDF has no readable text' })
  expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull()
})
