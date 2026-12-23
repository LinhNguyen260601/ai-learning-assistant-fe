import { fireEvent, screen, waitFor } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import Dashboard from '@/pages/dashboard'
import { dashboardService } from '@/services'
import { makeDashboard, makeDocument } from '@/test/fixtures'
import { renderWithProviders } from '@/test/render'
// The page loads this lazily; loading it here keeps that wait out of the tests
import '@/pages/document/components/UploadDocumentModal'

const getDashboard = vi.spyOn(dashboardService, 'getDashboard')

const response = makeDashboard([
  makeDocument({ _id: 'd1', lastAccessed: '2026-12-20T00:00:00Z' }),
  makeDocument({ _id: 'd2', lastAccessed: '2026-12-22T00:00:00Z' }),
])

it('does not invite a first upload while loading', async () => {
  getDashboard.mockReturnValue(new Promise(() => {}))
  renderWithProviders(<Dashboard />)
  await screen.findByRole('heading', { name: 'Dashboard' })
  expect(screen.queryByText('Upload your first document')).toBeNull()
  expect(screen.queryByText('0')).toBeNull()
})

it('offers a retry after an error', async () => {
  getDashboard.mockRejectedValue(new Error('down'))
  renderWithProviders(<Dashboard />)
  expect(await screen.findByRole('button', { name: 'Try again' })).toBeTruthy()
  expect(screen.queryByText('Upload your first document')).toBeNull()
})

it('resumes the most recently opened document', async () => {
  getDashboard.mockResolvedValue(response)
  renderWithProviders(<Dashboard />)
  const link = await screen.findByRole('link', { name: 'Continue studying' })
  expect(link.getAttribute('href')).toContain('/documents/d2')
  expect(link.className).toContain('ant-btn-variant-solid')
})

it('invites a first upload when there are no documents', async () => {
  getDashboard.mockResolvedValue(makeDashboard([]))
  renderWithProviders(<Dashboard />)
  expect(
    await screen.findByRole('heading', { name: 'Upload your first document' }),
  ).toBeTruthy()
})

it('opens the upload dialog', async () => {
  getDashboard.mockResolvedValue(response)
  renderWithProviders(<Dashboard />)
  fireEvent.click(
    await screen.findByRole('button', { name: 'Upload document' }),
  )
  expect(await screen.findByRole('dialog')).toBeTruthy()
})

it('refetches each time it is shown', async () => {
  getDashboard.mockResolvedValue(response)
  const first = renderWithProviders(<Dashboard />)
  await screen.findByRole('link', { name: 'Continue studying' })
  first.unmount()
  renderWithProviders(<Dashboard />, { queryClient: first.queryClient })
  await waitFor(() => expect(getDashboard).toHaveBeenCalledTimes(2))
})
