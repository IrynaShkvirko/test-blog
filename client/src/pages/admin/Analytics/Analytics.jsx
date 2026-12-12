import React, { useState } from 'react'
import { FilterBar, KpiSection, ChartSection, TableSection, DrillDownModal } from '../../../components/admin/analytics'
import { formatChartDate } from '../../../components/admin/analytics/constants'
import { useAnalytics, useAnalyticsDrillDown, useExportCsv } from '../../../hooks'
import { DEFAULT_PERIOD, DEFAULT_CATEGORY } from '../../../constants/analyticsConstants'

function Analytics() {
  const [period, setPeriod] = useState(DEFAULT_PERIOD)
  const [dateRange, setDateRange] = useState({ from: '', to: '' })
  const [category, setCategory] = useState(DEFAULT_CATEGORY)
  const [drillDate, setDrillDate] = useState(null)

  // Only send a custom range once it is complete and valid; otherwise the period applies
  const rangeActive = Boolean(dateRange.from && dateRange.to && dateRange.from <= dateRange.to)
  const filters = rangeActive
    ? { from: dateRange.from, to: dateRange.to, category }
    : { period, category }

  const analytics = useAnalytics(filters)
  const drillDown = useAnalyticsDrillDown({ ...filters, date: drillDate, enabled: Boolean(drillDate) })
  const { exportCsv, loading: exporting } = useExportCsv()

  const handlePeriodChange = (value) => {
    setPeriod(value)
    setDateRange({ from: '', to: '' })
  }

  return (
    <div className='flex-1 p-4 md:p-10 bg-blue-50/50 space-y-6 overflow-x-hidden'>
      <h1 className='text-2xl font-semibold text-gray-800'>Analytics</h1>

      <FilterBar
        period={rangeActive ? null : period}
        onPeriodChange={handlePeriodChange}
        from={dateRange.from}
        to={dateRange.to}
        onDateRangeChange={(from, to) => setDateRange({ from, to })}
        category={category}
        onCategoryChange={setCategory}
        onExport={() => exportCsv(filters)}
        exporting={exporting}
      />

      <KpiSection
        kpis={analytics.kpis}
        loading={analytics.loading}
        error={analytics.error}
        onRetry={analytics.refetch}
      />

      {!analytics.error && (
        <>
          <ChartSection
            viewsOverTime={analytics.viewsOverTime}
            publications={analytics.publications}
            categoryDistribution={analytics.categoryDistribution}
            commentActivity={analytics.commentActivity}
            viewsByCategory={analytics.viewsByCategory}
            loading={analytics.loading}
            onPointClick={setDrillDate}
            onCategoryClick={setCategory}
          />

          <TableSection
            topViewed={analytics.topViewed}
            topCommented={analytics.topCommented}
            lastComments={analytics.lastComments}
            loading={analytics.loading}
          />
        </>
      )}

      <DrillDownModal
        isOpen={Boolean(drillDate)}
        onClose={() => setDrillDate(null)}
        title={drillDate ? `Views on ${formatChartDate(drillDate, true)}` : ''}
        data={drillDown.data}
        loading={drillDown.loading}
      />
    </div>
  )
}

export default Analytics
