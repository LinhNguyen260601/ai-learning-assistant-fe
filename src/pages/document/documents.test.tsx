import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import Documents from '@/pages/document'
import { documentsService } from '@/services'
import { makeDocument } from '@/test/fixtures'
import { renderWithProviders } from '@/test/render'
import { DocumentStatus } from '@/types'

const getDocuments = vi.spyOn(documentsService, 'getDocuments')
const deleteDocument = vi.spyOn(documentsService, 'deleteDocument')

const retryDocument = vi.spyOn(documentsService, 'retryDocument')

const route = {
  path: '/_authenticated/documents',
  initialEntry: '/documents',
}

it('asks before deleting a document', async () => {
  getDocuments.mockResolvedValue({ documents: [makeDocument()], count: 1 })
  deleteDocument.mockResolvedValue(undefined as never)
  const { queryClient } = renderWithProviders(<Documents />, route)
  queryClient.setQueryData(['flashcard-sets'], { flashcardSets: [] })
  fireEvent.click(
    await screen.findByRole('button', { name: 'More options for Biology' }),
  )
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Delete' }))
  const dialog = await screen.findByRole('dialog')
  expect(deleteDocument).not.toHaveBeenCalled()
  fireEvent.click(within(dialog).getByRole('button', { name: 'Delete' }))
  await waitFor(() => expect(deleteDocument.mock.calls[0][0]).toBe('d1'))
  // The document's flashcard sets are gone too
  await waitFor(() =>
    expect(queryClient.getQueryState(['flashcard-sets'])?.isInvalidated).toBe(
      true,
    ),
  )
})

it('offers an upload when empty', async () => {
  getDocuments.mockResolvedValue({ documents: [], count: 0 })
  renderWithProviders(<Documents />, route)
  await screen.findByRole('heading', { name: 'No documents yet' })
  expect(
    screen.getAllByRole('button', { name: 'Upload document' }),
  ).toHaveLength(2)
})

it('does not claim the list is empty when it failed to load', async () => {
  getDocuments.mockRejectedValue(new Error('down'))
  renderWithProviders(<Documents />, route)
  expect(await screen.findByRole('button', { name: 'Try again' })).toBeTruthy()
  expect(screen.queryByText('No documents yet')).toBeNull()
})

it('refetches a list that an upload elsewhere made old', async () => {
  getDocuments.mockResolvedValue({ documents: [makeDocument()], count: 1 })
  const first = renderWithProviders(<Documents />, route)
  await screen.findByText('Biology')
  first.unmount()
  await first.queryClient.invalidateQueries({ queryKey: ['documents'] })
  renderWithProviders(<Documents />, {
    ...route,
    queryClient: first.queryClient,
  })
  await waitFor(() => expect(getDocuments).toHaveBeenCalledTimes(2))
})

it('shows one clear error when no file was chosen', async () => {
  getDocuments.mockResolvedValue({ documents: [makeDocument()], count: 1 })
  renderWithProviders(<Documents />, route)
  fireEvent.click(
    await screen.findByRole('button', { name: 'Upload document' }),
  )
  fireEvent.click(await screen.findByRole('button', { name: 'Upload' }))
  expect(await screen.findByText('Please upload a PDF file')).toBeTruthy()
  expect(screen.queryByText(/validation error/i)).toBeNull()
})

it('counts flashcard sets, not single cards', async () => {
  getDocuments.mockResolvedValue({
    documents: [makeDocument({ flashcardCount: 1 })],
    count: 1,
  })
  renderWithProviders(<Documents />, route)
  expect(await screen.findByText('1 flashcard set')).toBeTruthy()
})

it('shows the first page of a document on its card', async () => {
  getDocuments.mockResolvedValue({
    documents: [makeDocument({ thumbnailUrl: 'https://cdn/biology.jpg' })],
    count: 1,
  })
  const { container } = renderWithProviders(<Documents />, route)
  await screen.findByText('Biology')
  // The title says what the document is, so the picture has no name of its own
  const cover = container.querySelector('img[alt=""]')
  expect(cover?.getAttribute('src')).toBe('https://cdn/biology.jpg')
})

it('shows an icon when a document has no picture', async () => {
  getDocuments.mockResolvedValue({ documents: [makeDocument()], count: 1 })
  const { container } = renderWithProviders(<Documents />, route)
  await screen.findByText('Biology')
  expect(container.querySelector('li img')).toBeNull()
  expect(container.querySelector('.lucide-file-text')).toBeTruthy()
})

it('shows an icon when the picture does not load', async () => {
  getDocuments.mockResolvedValue({
    documents: [makeDocument({ thumbnailUrl: 'https://cdn/gone.jpg' })],
    count: 1,
  })
  const { container } = renderWithProviders(<Documents />, route)
  await screen.findByText('Biology')
  fireEvent.error(container.querySelector('li img')!)
  expect(container.querySelector('li img')).toBeNull()
  expect(container.querySelector('.lucide-file-text')).toBeTruthy()
})

const listOf = (overrides: Parameters<typeof makeDocument>[0]) => ({
  documents: [makeDocument(overrides)],
  count: 1,
})

it('shows that a PDF is processing, then its counts when it is ready', async () => {
  getDocuments
    .mockResolvedValueOnce(listOf({ status: DocumentStatus.PROCESSING }))
    .mockResolvedValue(listOf({}))
  renderWithProviders(<Documents />, route)
  expect(await screen.findByText('Processing')).toBeTruthy()
  expect(screen.queryByRole('button', { name: /Try again/ })).toBeNull()
  expect(screen.queryByText('2 flashcard sets')).toBeNull()
  await screen.findByText('2 flashcard sets', undefined, { timeout: 15_000 })
  expect(screen.queryByText('Processing')).toBeNull()
  expect(await screen.findByText('Biology is ready')).toBeTruthy()
}, 20_000)

it('reads a PDF again after a failure', async () => {
  getDocuments
    .mockResolvedValueOnce(
      listOf({ status: DocumentStatus.FAILED, failureReason: 'unreadable' }),
    )
    .mockResolvedValue(listOf({ status: DocumentStatus.PROCESSING }))
  retryDocument.mockResolvedValue(undefined)
  renderWithProviders(<Documents />, route)
  await screen.findByText('Could not read this PDF')
  const button = screen.getByRole('button', { name: 'Try again: Biology' })
  button.focus()
  fireEvent.click(button)
  expect(await screen.findByText('Processing')).toBeTruthy()
  // The button is gone, so a keyboard user must land somewhere on the card
  expect(document.activeElement).toBe(
    screen.getByRole('link', { name: 'Biology' }),
  )
  expect(retryDocument.mock.calls[0][0]).toBe('d1')
})

it('does not offer a retry for a PDF without text', async () => {
  getDocuments.mockResolvedValue(
    listOf({ status: DocumentStatus.FAILED, failureReason: 'no_text' }),
  )
  renderWithProviders(<Documents />, route)
  expect(await screen.findByText('No readable text')).toBeTruthy()
  expect(screen.queryByRole('button', { name: /Try again/ })).toBeNull()
})
