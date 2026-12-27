import { Link } from 'react-router-dom'
import Card from '../../../ui/Card'
import Badge from '../../../ui/Badge'
import Skeleton from '../../../ui/Skeleton'
import { getBlogDetailPath } from '../../../../constants/routes'

const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }) : ''

// Items: { id, author, content, blogTitle, blogId?, createdAt, isApproved }. Title is a link only when blogId is present.
function RecentCommentsTable({ data = [], loading = false }) {
  return (
    <Card className='border border-gray-100 p-5'>
      <h3 className='font-semibold text-gray-800 mb-2'>Recent Comments</h3>
      {loading ? (
        <div className='space-y-4 pt-2'>
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className='space-y-2'>
              <Skeleton height={12} className='w-24' />
              <Skeleton height={12} className='w-2/3' />
              <Skeleton height={12} className='w-1/2' />
            </div>
          ))}
        </div>
      ) : data.length === 0 ? (
        <p className='py-8 text-center text-sm text-gray-400'>No comments yet</p>
      ) : (
        <ul>
          {data.slice(0, 5).map((c, i) => (
            <li key={c.id}>
              {i > 0 && <hr className='border-gray-100' />}
              <div className='py-3 text-sm'>
                <p className='font-semibold text-gray-800'>{c.author}</p>
                <p className='italic text-gray-600 mt-1'>{c.content}</p>
                <div className='flex flex-wrap items-center gap-2 mt-2 text-xs text-gray-500'>
                  {c.blogId ? (
                    <Link to={getBlogDetailPath(c.blogId)} className='text-primary hover:underline'>
                      {c.blogTitle}
                    </Link>
                  ) : (
                    <span className='text-primary'>{c.blogTitle}</span>
                  )}
                  <span aria-hidden='true'>•</span>
                  <span>{formatDate(c.createdAt)}</span>
                  <Badge variant={c.isApproved ? 'success' : 'pending'} size='sm'>
                    {c.isApproved ? 'Approved' : 'Pending'}
                  </Badge>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

export default RecentCommentsTable
