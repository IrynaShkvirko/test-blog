import Skeleton from '../../ui/Skeleton'

function Trend({ trend }) {
  const { direction, percentChange = 0 } = trend || {}
  if (!trend || percentChange === 0 || (direction !== 'up' && direction !== 'down')) {
    return <p className='mt-2 text-xs text-gray-400'>—</p>
  }
  const up = direction === 'up'
  return (
    <p className={`mt-2 text-xs ${up ? 'text-green-600' : 'text-red-600'}`}>
      <span aria-hidden='true'>{up ? '↑' : '↓'}</span>{' '}
      <span className='sr-only'>{up ? 'Up' : 'Down'} </span>
      {Math.abs(percentChange).toFixed(1)}% vs previous period
    </p>
  )
}

// trend: undefined hides the trend row (e.g. Most Active Category); null shows a dash.
function KpiCard({ label, value, subText, trend, loading = false }) {
  return (
    <div className='bg-white border border-gray-100 rounded-lg p-4 min-w-0'>
      {loading ? (
        <>
          <Skeleton height={12} className='w-24' />
          <Skeleton height={28} className='w-16 mt-3' />
          <Skeleton height={12} className='w-32 mt-3' />
        </>
      ) : (
        <>
          <p className='text-xs text-gray-500'>{label}</p>
          <p className='mt-1 text-2xl font-bold text-gray-900 truncate'>{value}</p>
          {trend !== undefined && <Trend trend={trend} />}
          {subText && <p className='mt-1 text-xs text-gray-400'>{subText}</p>}
        </>
      )}
    </div>
  )
}

export default KpiCard
