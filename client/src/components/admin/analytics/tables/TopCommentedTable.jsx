import { Link } from 'react-router-dom'
import Card from '../../../ui/Card'
import Skeleton from '../../../ui/Skeleton'
import { getBlogDetailPath } from '../../../../constants/routes'

function TopCommentedTable({ data = [], loading = false }) {
  return (
    <Card className='border border-gray-100 p-5'>
      <h3 className='font-semibold text-gray-800 mb-4'>Top Commented Posts</h3>
      <div className='overflow-x-auto'>
        <table className='w-full text-sm text-left'>
          <thead className='bg-gray-50 text-gray-600 text-xs'>
            <tr>
              <th className='px-3 py-2 font-semibold'>Title</th>
              <th className='px-3 py-2 font-semibold'>Category</th>
              <th className='px-3 py-2 font-semibold'>Comments</th>
              <th className='px-3 py-2 font-semibold'>Views</th>
            </tr>
          </thead>
          <tbody className='divide-y divide-gray-100'>
            {loading
              ? Array.from({ length: 5 }, (_, i) => (
                  <tr key={i}>
                    <td colSpan={4} className='px-3 py-3'>
                      <Skeleton height={16} className='w-full' />
                    </td>
                  </tr>
                ))
              : data.slice(0, 5).map((post) => (
                  <tr key={post.id}>
                    <td className='px-3 py-3'>
                      <Link to={getBlogDetailPath(post.id)} className='text-primary hover:underline'>
                        {post.title}
                      </Link>
                    </td>
                    <td className='px-3 py-3 text-gray-700'>{post.category}</td>
                    <td className='px-3 py-3 font-semibold'>
                      {post.commentsApproved ?? 0} / {post.commentsTotal ?? 0}
                    </td>
                    <td className='px-3 py-3 font-semibold'>{(post.views ?? 0).toLocaleString('en-US')}</td>
                  </tr>
                ))}
          </tbody>
        </table>
        {!loading && data.length === 0 && <p className='py-8 text-center text-sm text-gray-400'>No posts yet</p>}
      </div>
    </Card>
  )
}

export default TopCommentedTable
