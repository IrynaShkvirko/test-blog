import React from 'react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { CHART_HEIGHT, formatChartDate } from '../constants'

function ViewsOverTimeChart({ data, onPointClick, loading }) {
  if (loading) return <div className='animate-pulse bg-gray-100 rounded' style={{ height: CHART_HEIGHT }} />
  if (!data?.length) {
    return <p className='flex items-center justify-center text-sm text-gray-500' style={{ height: CHART_HEIGHT }}>No views data for selected period</p>
  }

  const handleClick = (state) => {
    if (state?.activeLabel && onPointClick) onPointClick(state.activeLabel)
  }

  return (
    <ResponsiveContainer width='100%' height={CHART_HEIGHT}>
      <AreaChart data={data} onClick={handleClick} className={onPointClick ? 'cursor-pointer' : ''}>
        <CartesianGrid strokeDasharray='3 3' vertical={false} />
        <XAxis dataKey='date' tickFormatter={(value) => formatChartDate(value)} tick={{ fontSize: 12 }} />
        <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
        <Tooltip labelFormatter={(value) => formatChartDate(value, true)} />
        <Area type='monotone' dataKey='views' name='Views' stroke='#5044e5' fill='#5044e5' fillOpacity={0.15} />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export default ViewsOverTimeChart
