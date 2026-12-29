import { useAppContext } from '../../../../context/AppContext'
import { useApiQuery } from '../../../core'
import { MESSAGES } from '../../../../constants/messages'

const defaultDashboard = {
  blogs: 0,
  comments: 0,
  drafts: 0,
  recentBlogs: [],
  recentComments: []
}

export function useAdminDashboard(status = 'all') {
  const { axios } = useAppContext()
  
  const { data, loading, error, refetch } = useApiQuery(
    () => axios.get('/api/admin/dashboard', { params: { status } }),
    {
      errorMessage: MESSAGES.ERROR_GENERIC,
      dependencies: [status]
    }
  )

  return {
    dashboardData: data?.dashboardData || defaultDashboard,
    // Full-page loading only until the first response; later requests keep the page in place
    loading: loading && !data,
    isFetching: loading,
    error,
    refetch
  }
}

