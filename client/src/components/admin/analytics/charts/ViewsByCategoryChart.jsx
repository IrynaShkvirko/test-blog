import React from 'react'
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { CATEGORY_COLORS, CHART_HEIGHT } from '../constants'

function ViewsByCategoryChart({ data, loading }) {
  if (loading) return <div className='animate-pulse bg-gray-100 rounded' style={{ height: CHART_HEIGHT }} />
  if (!data?.length) {
    return <p className='flex items-center justify-center text-sm text-gray-500' style={{ height: CHART_HEIGHT }}>No views data for selected period</p>
  }

  const sorted = [...data].sort((a, b) => b.views - a.views)

  return (
    <ResponsiveContainer width='100%' height={CHART_HEIGHT}>
      <BarChart data={sorted} layout='vertical' margin={{ right: 24 }}>
        <CartesianGrid strokeDasharray='3 3' horizontal={false} />
        <XAxis type='number' allowDecimals={false} tick={{ fontSize: 12 }} />
        <YAxis type='category' dataKey='category' width={90} tick={{ fontSize: 12 }} />
        <Tooltip />
        <Bar dataKey='views' name='Views' label={{ position: 'right', fontSize: 12 }}>
          {sorted.map(({ category }) => (
            <Cell key={category} fill={CATEGORY_COLORS[category] || '#9ca3af'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

export default ViewsByCategoryChart
