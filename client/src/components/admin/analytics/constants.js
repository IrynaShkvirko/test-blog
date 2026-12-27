export const CATEGORY_COLORS = {
  Technology: '#3b82f6',
  Lifestyle: '#a855f7',
  Startup: '#22c55e',
  Finance: '#f97316',
}

export const CHART_HEIGHT = 280

// Parse 'YYYY-MM' / 'YYYY-MM-DD' as UTC so labels don't shift a day in negative timezones
export const formatChartDate = (value, long = false) => {
  const [year, month, day] = String(value).split('-').map(Number)
  if (!year || !month) return value
  const date = new Date(Date.UTC(year, month - 1, day || 1))
  const options = day
    ? { month: 'short', day: 'numeric', ...(long && { year: 'numeric' }) }
    : { month: 'short', year: 'numeric' }
  return date.toLocaleDateString('en-US', { ...options, timeZone: 'UTC' })
}
