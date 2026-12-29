import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import RecentComments from './RecentComments'

const { mockAxios } = vi.hoisted(() => ({ mockAxios: { post: vi.fn() } }))

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}))

vi.mock('../../../../context/AppContext', () => ({
  useAppContext: () => ({ axios: mockAxios }),
}))

const comment = { _id: 'c1', name: 'Ann', content: 'Nice post', isApproved: false, blog: { title: 'Hello' } }

describe('RecentComments', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    mockAxios.post.mockReset().mockResolvedValue({ data: { success: true } })
  })

  it('approves a comment and refreshes', async () => {
    const onUpdate = vi.fn()
    render(<RecentComments comments={[comment]} onUpdate={onUpdate} />)

    await userEvent.click(screen.getByRole('button', { name: 'Approve' }))

    expect(mockAxios.post).toHaveBeenCalledWith('/api/admin/approve-comment', { id: 'c1' })
    await waitFor(() => expect(onUpdate).toHaveBeenCalled())
  })

  it('deletes a comment only after confirmation', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false)
    render(<RecentComments comments={[comment]} />)
    const button = screen.getByRole('button', { name: 'Delete comment' })

    await userEvent.click(button)
    expect(mockAxios.post).not.toHaveBeenCalled()

    confirm.mockReturnValue(true)
    await userEvent.click(button)
    expect(mockAxios.post).toHaveBeenCalledWith('/api/admin/delete-comment', { id: 'c1' })
  })

  it('shows Approved instead of the button, and an empty state', () => {
    const { rerender } = render(<RecentComments comments={[{ ...comment, isApproved: true }]} />)
    expect(screen.getByText('Approved')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Approve' })).toBeNull()

    rerender(<RecentComments comments={[]} />)
    expect(screen.getByText('No comments yet')).toBeTruthy()
  })
})
