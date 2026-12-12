import { useEffect, useId, useRef } from 'react'
import { Link } from 'react-router-dom'
import Skeleton from '../../ui/Skeleton'
import { getBlogDetailPath } from '../../../constants/routes'

const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) : '—'

const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'

// data: [{ id, title, category, views, publishDate }]
function DrillDownModal({ isOpen, onClose, title, data = [], loading = false }) {
  const dialogRef = useRef(null)
  const closeRef = useRef(null)
  const onCloseRef = useRef(onClose)
  const titleId = useId()

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!isOpen) return
    const previouslyFocused = document.activeElement
    closeRef.current?.focus()

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onCloseRef.current?.()
        return
      }
      if (e.key !== 'Tab' || !dialogRef.current) return
      const nodes = dialogRef.current.querySelectorAll(FOCUSABLE)
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      } else if (!dialogRef.current.contains(document.activeElement)) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      previouslyFocused?.focus?.()
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div
      className='fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4'
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={dialogRef}
        role='dialog'
        aria-modal='true'
        aria-labelledby={titleId}
        className='bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col'
      >
        <div className='flex items-center justify-between px-5 py-4 border-b border-gray-100'>
          <h2 id={titleId} className='font-semibold text-gray-800'>
            {title}
          </h2>
          <button
            ref={closeRef}
            type='button'
            onClick={onClose}
            aria-label='Close'
            className='text-gray-400 hover:text-gray-700 text-xl leading-none cursor-pointer px-1'
          >
            ×
          </button>
        </div>
        <div className='overflow-auto p-5'>
          {loading ? (
            <div className='space-y-3'>
              {Array.from({ length: 5 }, (_, i) => (
                <Skeleton key={i} height={16} className='w-full' />
              ))}
            </div>
          ) : data.length === 0 ? (
            <p className='py-8 text-center text-sm text-gray-400'>No posts for this period</p>
          ) : (
            <table className='w-full text-sm text-left'>
              <thead className='bg-gray-50 text-gray-600 text-xs'>
                <tr>
                  <th className='px-3 py-2 font-semibold'>Title</th>
                  <th className='px-3 py-2 font-semibold'>Category</th>
                  <th className='px-3 py-2 font-semibold'>Views</th>
                  <th className='px-3 py-2 font-semibold'>Publish Date</th>
                </tr>
              </thead>
              <tbody className='divide-y divide-gray-100'>
                {data.map((post) => (
                  <tr key={post.id}>
                    <td className='px-3 py-3'>
                      <Link to={getBlogDetailPath(post.id)} className='text-primary hover:underline'>
                        {post.title}
                      </Link>
                    </td>
                    <td className='px-3 py-3 text-gray-700'>{post.category}</td>
                    <td className='px-3 py-3 font-semibold'>{(post.views ?? 0).toLocaleString('en-US')}</td>
                    <td className='px-3 py-3 text-gray-700'>{formatDate(post.publishDate)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}

export default DrillDownModal
