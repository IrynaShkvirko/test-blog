import { describe, it, expect, vi } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useAnalytics } from '.'

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}))

const mockGet = vi.fn((url) =>
  Promise.resolve({
    data: url.endsWith('/kpis')
      ? { success: true, kpis: { totalViews: { value: 5 } } }
      : { success: true, data: [{ url }] },
  })
)

vi.mock('../../../../api/axiosConfig', () => ({
  default: { get: (...args) => mockGet(...args) },
}))

describe('useAnalytics', () => {
  it('omits empty dates and the All category, and unwraps each response', async () => {
    const { result } = renderHook(() =>
      useAnalytics({ period: '30', from: '', to: '', category: 'All' })
    )

    await waitFor(() => expect(result.current.loading).toBe(false))

    expect(mockGet).toHaveBeenCalledTimes(9)
    expect(mockGet).toHaveBeenCalledWith('/api/admin/analytics/kpis', { params: { period: '30' } })
    expect(result.current.kpis).toEqual({ totalViews: { value: 5 } })
    expect(result.current.topViewed).toEqual([{ url: '/api/admin/analytics/top-viewed' }])
    expect(result.current.error).toBeNull()
  })

  it('passes a date range and a specific category', async () => {
    mockGet.mockClear()
    renderHook(() =>
      useAnalytics({ period: 'all', from: '2026-01-01', to: '2026-02-01', category: 'Finance' })
    )

    await waitFor(() => expect(mockGet).toHaveBeenCalledTimes(9))
    expect(mockGet).toHaveBeenCalledWith('/api/admin/analytics/last-comments', {
      params: { period: 'all', from: '2026-01-01', to: '2026-02-01', category: 'Finance' },
    })
  })
})
