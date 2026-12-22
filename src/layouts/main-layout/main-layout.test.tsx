import { fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import MainLayout from '@/layouts/main-layout'
import { SidebarNav } from '@/layouts/main-layout/components/Sidebar'
import { renderWithProviders } from '@/test/render'

const desktopWidth = window.innerWidth

afterEach(() => {
  window.innerWidth = desktopWidth
})

describe('SidebarNav', () => {
  it('marks the parent section as current on a child page', async () => {
    renderWithProviders(<SidebarNav collapsed={false} />, {
      path: '/documents/$id',
      initialEntry: '/documents/1',
    })
    const documents = await screen.findByRole('link', { name: 'Documents' })
    const dashboard = screen.getByRole('link', { name: 'Dashboard' })
    expect(documents.getAttribute('aria-current')).toBe('page')
    expect(dashboard.getAttribute('aria-current')).toBeNull()
  })

  it('keeps link names when collapsed', async () => {
    renderWithProviders(<SidebarNav collapsed />)
    expect(await screen.findByRole('link', { name: 'Flashcards' })).toBeTruthy()
  })
})

describe('MainLayout', () => {
  it('has no notifications button', async () => {
    renderWithProviders(<MainLayout />)
    await screen.findByRole('button', { name: 'User menu' })
    expect(screen.queryByRole('button', { name: 'Notifications' })).toBeNull()
  })

  it('opens the menu on a phone and closes it after choosing a page', async () => {
    window.innerWidth = 375
    renderWithProviders(<MainLayout />)
    fireEvent.click(await screen.findByRole('button', { name: 'Open menu' }))
    const dialog = await screen.findByRole('dialog')
    fireEvent.click(await screen.findByRole('link', { name: 'Documents' }))
    await waitFor(() =>
      expect(dialog.closest('.ant-drawer-open')).toBeNull(),
    )
  })
})
