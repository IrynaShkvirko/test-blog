import { classNames } from '../../../../utils/helpers'

const PERIODS = [
  { label: '7d', value: '7' },
  { label: '30d', value: '30' },
  { label: '90d', value: '90' },
  { label: '1y', value: '365' },
  { label: 'All', value: 'all' }
]

// `value` matching no option (e.g. null during a custom range) leaves all buttons inactive.
function PeriodFilter({ value, onChange }) {
  return (
    <div role='group' aria-label='Period' className='inline-flex rounded-md bg-gray-100 p-1'>
      {PERIODS.map((p) => {
        const active = String(value) === p.value
        return (
          <button
            key={p.value}
            type='button'
            aria-pressed={active}
            onClick={() => onChange(p.value)}
            className={classNames(
              'px-3 py-1 text-sm rounded cursor-pointer transition-colors',
              active ? 'bg-gray-300 font-semibold text-gray-900' : 'text-gray-600 hover:bg-gray-200'
            )}
          >
            {p.label}
          </button>
        )
      })}
    </div>
  )
}

export default PeriodFilter
