// Pure helpers for analytics: date ranges, Mongo filters, trends.

// Mirrors client/src/constants/categories.js (without 'All')
export const CATEGORIES = ['Technology', 'Startup', 'Lifestyle', 'Finance']

const DAY = 24 * 60 * 60 * 1000
// Accepts both the '7d' style and the plain-days style from the requirements doc
const PERIOD_DAYS = { '7d': 7, '30d': 30, '90d': 90, '1y': 365, 7: 7, 30: 30, 90: 90, 365: 365 }

export const BUCKET_FORMATS = { day: '%Y-%m-%d', week: '%G-W%V', month: '%Y-%m' }

// Returns { from, to } or null when the input is invalid. Explicit from/to override period.
export const getDateRange = (period = '30d', from, to, now = new Date()) => {
  if (from !== undefined || to !== undefined) {
    const range = { from: new Date(from), to: new Date(to) }
    // A date-only `to` means "through the end of that day"
    if (/^\d{4}-\d{2}-\d{2}$/.test(to)) range.to.setUTCHours(23, 59, 59, 999)
    if (isNaN(range.from) || isNaN(range.to) || range.from > range.to) return null
    return range
  }
  if (period === 'all') return { from: new Date(0), to: now }
  const days = PERIOD_DAYS[period]
  return days ? { from: new Date(now - days * DAY), to: now } : null
}

// Same-length window ending just before `from`
export const getPreviousPeriod = (from, to) => ({
  from: new Date(from - (to - from) - 1),
  to: new Date(from - 1)
})

// Published blogs, optionally limited to createdAt range and category
export const buildBlogFilter = ({ from, to, category }) => ({
  isPublished: true,
  ...(from && { createdAt: { $gte: from, $lte: to } }),
  ...(category && category !== 'All' && { category })
})

export const buildViewFilter = ({ from, to }, blogIds) => ({
  blog: { $in: blogIds },
  isAdminView: false,
  viewedAt: { $gte: from, $lte: to }
})

export const getBucketSize = (from, to) => {
  const days = (to - from) / DAY
  if (days <= 31) return 'day'
  if (days <= 90) return 'week'
  return 'month'
}

export const calculateTrend = (current, previous) => {
  if (!previous) return current > 0 ? { direction: 'up', percentChange: 100 } : { direction: 'unchanged', percentChange: 0 }
  const change = Math.round(((current - previous) / previous) * 10000) / 100
  return { direction: change > 0 ? 'up' : change < 0 ? 'down' : 'unchanged', percentChange: Math.abs(change) }
}
