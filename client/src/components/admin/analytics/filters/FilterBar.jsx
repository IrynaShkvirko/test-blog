import PeriodFilter from './PeriodFilter'
import CategoryFilter from './CategoryFilter'
import ExportButton from '../ExportButton'

const dateInputClass =
  'border border-gray-300 rounded-md px-2 py-1.5 text-sm bg-white outline-none focus:border-primary'

// from/to are 'YYYY-MM-DD' strings (or ''); onDateRangeChange(from, to) fires on every edit,
// the page decides whether to fetch while the range is invalid.
function FilterBar({
  period,
  onPeriodChange,
  from = '',
  to = '',
  onDateRangeChange,
  category,
  onCategoryChange,
  onExport,
  exporting = false
}) {
  const invalidRange = Boolean(from && to && from > to)

  return (
    <div className='bg-white border border-gray-100 rounded-lg p-3'>
      <div className='flex flex-wrap items-center gap-3'>
        <PeriodFilter value={period} onChange={onPeriodChange} />
        <div className='flex items-center gap-2'>
          <input
            type='date'
            aria-label='From date'
            value={from}
            max={to || undefined}
            onChange={(e) => onDateRangeChange(e.target.value, to)}
            aria-invalid={invalidRange}
            className={dateInputClass}
          />
          <span className='text-gray-400'>–</span>
          <input
            type='date'
            aria-label='To date'
            value={to}
            min={from || undefined}
            onChange={(e) => onDateRangeChange(from, e.target.value)}
            aria-invalid={invalidRange}
            className={dateInputClass}
          />
        </div>
        <CategoryFilter value={category} onChange={onCategoryChange} />
        <ExportButton onClick={onExport} loading={exporting} disabled={invalidRange} />
      </div>
      {invalidRange && (
        <p role='alert' className='mt-2 text-xs text-red-500'>
          "From" date must be on or before "To" date.
        </p>
      )}
    </div>
  )
}

export default FilterBar
