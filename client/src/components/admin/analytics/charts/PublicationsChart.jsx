import React from 'react'
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { CATEGORY_COLORS, CHART_HEIGHT, formatChartDate } from '../constants'

function PublicationsChart({ data, loading }) {
  if (loading) return <div className='animate-pulse bg-gray-100 rounded' style={{ height: CHART_HEIGHT }} />
  if (!data?.length) {
    return <p className='flex items-center justify-center text-sm text-gray-500' style={{ height: CHART_HEIGHT }}>No publications for selected period</p>
  }

  return (
    <ResponsiveContainer width='100%' height={CHART_HEIGHT}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray='3 3' vertical={false} />
        <XAxis dataKey='date' tickFormatter={(value) => formatChartDate(value)} tick={{ fontSize: 12 }} />
        <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
        <Tooltip labelFormatter={(value) => formatChartDate(value, true)} />
        <Legend />
        {Object.entries(CATEGORY_COLORS).map(([category, color]) => (
          <Bar key={category} dataKey={category} stackId='categories' fill={color} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  )
}

export default PublicationsChart
