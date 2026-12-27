import { BLOG_CATEGORIES } from '../../../../constants/categories'

function CategoryFilter({ value = 'All', onChange }) {
  return (
    <select
      aria-label='Category'
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className='border border-gray-300 rounded-md px-3 py-1.5 text-sm bg-white outline-none focus:border-primary'
    >
      {BLOG_CATEGORIES.map((c) => (
        <option key={c} value={c}>
          {c}
        </option>
      ))}
    </select>
  )
}

export default CategoryFilter
