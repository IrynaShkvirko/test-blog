import { useApiQuery } from '../../../core'
import { analyticsApi } from '../../../../api/analyticsApi'
import { MESSAGES } from '../../../../constants/messages'

export function useAnalyticsDrillDown({ date, period, from, to, category, enabled = false } = {}) {
  const isEnabled = enabled && Boolean(date)

  const { data, loading, error, refetch } = useApiQuery(
    () => analyticsApi.getDrillDown({ date, period, from, to, category }),
    {
      enabled: isEnabled,
      dependencies: [date, period, from, to, category],
      errorMessage: MESSAGES.ERROR_GENERIC
    }
  )

  return {
    data: data?.data ?? [],
    loading: isEnabled && loading,
    error,
    refetch
  }
}
