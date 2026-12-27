import { classNames } from '../../../utils/helpers'

function Skeleton({ className = '', width, height, rounded = 'rounded' }) {
  return (
    <div
      aria-hidden='true'
      className={classNames('animate-pulse bg-gray-200', rounded, className)}
      style={{ width, height }}
    />
  )
}

export default Skeleton
