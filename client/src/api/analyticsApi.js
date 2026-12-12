import axios from './axiosConfig'
import { DEFAULT_CATEGORY } from '../constants/analyticsConstants'

// Paths kept local until integration moves them into API_ENDPOINTS
const BASE = '/api/admin/analytics'

// Drops empty from/to and the 'All' category so the server applies its defaults
export function buildAnalyticsParams({ period, from, to, category, ...rest } = {}) {
  const params = { ...rest }
  if (period) params.period = period
  if (from) params.from = from
  if (to) params.to = to
  if (category && category !== DEFAULT_CATEGORY) params.category = category
  return params
}

const get = (path, filters, config) =>
  axios.get(`${BASE}/${path}`, { params: buildAnalyticsParams(filters), ...config })

export const analyticsApi = {
  getKpis: (filters) => get('kpis', filters),
  getViewsOverTime: (filters) => get('views-over-time', filters),
  getPublications: (filters) => get('publications', filters),
  getCategoryDistribution: (filters) => get('category-distribution', filters),
  getCommentActivity: (filters) => get('comment-activity', filters),
  getViewsByCategory: (filters) => get('views-by-category', filters),
  getTopViewed: (filters) => get('top-viewed', filters),
  getTopCommented: (filters) => get('top-commented', filters),
  getLastComments: (filters) => get('last-comments', filters),
  exportCsv: (filters) => get('export', filters, { responseType: 'blob' }),
  // filters may include `date` for the clicked bucket
  getDrillDown: (filters) => get('drill-down', filters),
  recordView: (blogId, data) => axios.post(`/api/blog/${blogId}/view`, data)
}
