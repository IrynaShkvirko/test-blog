import { useState, useCallback } from 'react'
import toast from 'react-hot-toast'
import { analyticsApi } from '../../../../api/analyticsApi'

const toIsoDate = (date) => date.toISOString().slice(0, 10)

export function getExportFilename({ period, from, to } = {}) {
  if (from && to) return `analytics-${from.slice(0, 10)}-to-${to.slice(0, 10)}.csv`
  const days = Number(period)
  if (days > 0) {
    const end = new Date()
    const start = new Date(end.getTime() - days * 24 * 60 * 60 * 1000)
    return `analytics-${toIsoDate(start)}-to-${toIsoDate(end)}.csv`
  }
  return 'analytics-all-time.csv'
}

// Not built on useApiMutation: a blob response has no `success` field to check
export function useExportCsv() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const exportCsv = useCallback(async (filters = {}) => {
    setLoading(true)
    setError(null)
    try {
      const response = await analyticsApi.exportCsv(filters)
      const url = URL.createObjectURL(new Blob([response.data], { type: 'text/csv' }))
      const link = document.createElement('a')
      link.href = url
      link.download = getExportFilename(filters)
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
      return { success: true }
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message || 'Failed to export CSV'
      setError(errMsg)
      toast.error(errMsg)
      return { success: false, message: errMsg }
    } finally {
      setLoading(false)
    }
  }, [])

  return { exportCsv, loading, error }
}
