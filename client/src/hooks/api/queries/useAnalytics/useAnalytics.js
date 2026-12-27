import { useApiQuery } from '../../../core'
import { analyticsApi } from '../../../../api/analyticsApi'
import { MESSAGES } from '../../../../constants/messages'

// Every endpoint except kpis returns { success, data: [...] }
const LIST_KEYS = {
  viewsOverTime: analyticsApi.getViewsOverTime,
  publications: analyticsApi.getPublications,
  categoryDistribution: analyticsApi.getCategoryDistribution,
  commentActivity: analyticsApi.getCommentActivity,
  viewsByCategory: analyticsApi.getViewsByCategory,
  topViewed: analyticsApi.getTopViewed,
  topCommented: analyticsApi.getTopCommented,
  lastComments: analyticsApi.getLastComments
}

async function fetchAnalytics(filters) {
  const keys = Object.keys(LIST_KEYS)
  const [kpisRes, ...listRes] = await Promise.all([
    analyticsApi.getKpis(filters),
    ...keys.map((key) => LIST_KEYS[key](filters))
  ])
  const failed = [kpisRes, ...listRes].find((res) => !res.data.success)
  if (failed) return failed

  const result = { success: true, kpis: kpisRes.data.kpis ?? null }
  keys.forEach((key, i) => { result[key] = listRes[i].data.data ?? [] })
  // useApiQuery reads response.data
  return { data: result }
}

export function useAnalytics({ period, from, to, category } = {}) {
  const { data, loading, error, refetch } = useApiQuery(
    () => fetchAnalytics({ period, from, to, category }),
    {
      dependencies: [period, from, to, category],
      errorMessage: MESSAGES.ERROR_GENERIC
    }
  )

  return {
    kpis: data?.kpis ?? null,
    viewsOverTime: data?.viewsOverTime ?? [],
    publications: data?.publications ?? [],
    categoryDistribution: data?.categoryDistribution ?? [],
    commentActivity: data?.commentActivity ?? [],
    viewsByCategory: data?.viewsByCategory ?? [],
    topViewed: data?.topViewed ?? [],
    topCommented: data?.topCommented ?? [],
    lastComments: data?.lastComments ?? [],
    loading,
    error,
    refetch
  }
}
