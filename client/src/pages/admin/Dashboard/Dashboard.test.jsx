import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Dashboard from './Dashboard'

const { mockAxios } = vi.hoisted(() => ({ mockAxios: { get: vi.fn() } }))

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}))

vi.mock('../../../context/AppContext', () => ({
  useAppContext: () => ({ axios: mockAxios }),
}))

const respond = (recentBlogs) => ({
  data: { success: true, dashboardData: { blogs: 1, comments: 0, drafts: 0, recentBlogs, recentComments: [] } },
})

describe('Dashboard status filter', () => {
  it('requests the selected status and ignores a late response for the previous one', async () => {
    const pending = {}
    mockAxios.get.mockImplementation((url, { params }) =>
      new Promise((resolve) => { pending[params.status] = resolve })
    )
    const user = userEvent.setup()
    render(<Dashboard />)
    pending.all(respond([]))

    const select = await screen.findByRole('combobox', { name: 'Filter by status' })
    await user.selectOptions(select, 'published')
    await user.selectOptions(select, 'unpublished')

    pending.unpublished(respond([]))
    expect(await screen.findByText('No unpublished blogs found')).toBeTruthy()

    pending.published(respond([{ _id: '1', title: 'Stale row', isPublished: true }]))
    await new Promise((resolve) => setTimeout(resolve))
    expect(screen.queryByText('Stale row')).toBeNull()
    expect(mockAxios.get).toHaveBeenLastCalledWith('/api/admin/dashboard', { params: { status: 'unpublished' } })
  })
})
