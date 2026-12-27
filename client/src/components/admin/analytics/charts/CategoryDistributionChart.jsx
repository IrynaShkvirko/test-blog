import React from 'react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { CATEGORY_COLORS, CHART_HEIGHT } from '../constants'

function CategoryDistributionChart({ data, onCategoryClick, loading }) {
  if (loading) return <div className='animate-pulse bg-gray-100 rounded' style={{ height: CHART_HEIGHT }} />

  const segments = (data || []).filter((item) => item.count > 0)
  if (!segments.length) {
    return <p className='flex items-center justify-center text-sm text-gray-500' style={{ height: CHART_HEIGHT }}>No posts for selected period</p>
  }

  const total = segments.reduce((sum, item) => sum + item.count, 0)

  const renderTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null
    const { category, count } = payload[0].payload
    return (
      <div className='bg-white border border-gray-200 rounded px-3 py-2 text-sm shadow-sm'>
        <p className='font-medium'>{category}</p>
        <p className='text-gray-600'>{count} posts ({((count / total) * 100).toFixed(1)}%)</p>
      </div>
    )
  }

  return (
    <ResponsiveContainer width='100%' height={CHART_HEIGHT}>
      <PieChart>
        <Pie
          data={segments}
          dataKey='count'
          nameKey='category'
          innerRadius={60}
          outerRadius={90}
          onClick={(entry) => onCategoryClick?.(entry.payload.category)}
          className={onCategoryClick ? 'cursor-pointer' : ''}
        >
          {segments.map(({ category }) => (
            <Cell key={category} fill={CATEGORY_COLORS[category] || '#9ca3af'} />
          ))}
        </Pie>
        <Tooltip content={renderTooltip} />
      </PieChart>
    </ResponsiveContainer>
  )
}

export default CategoryDistributionChart
