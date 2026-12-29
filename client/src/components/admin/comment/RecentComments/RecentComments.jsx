import React from 'react'
import { assets } from '../../../../assets/assets'
import { Badge } from '../../../ui'
import { useCommentActions } from '../../../../hooks'
import { formatDate } from '../../../../utils/formatters'

function RecentCommentItem({ comment, onUpdate }) {
  const { _id, blog, name, content, createdAt, isApproved } = comment
  const { approveComment, deleteComment, inProgress } = useCommentActions()

  const runAction = async (action) => {
    const result = await action(_id)
    if (result.success && onUpdate) {
      onUpdate()
    }
  }

  return (
    <li className='flex flex-wrap items-start justify-between gap-3 px-4 py-4 xl:px-6'>
      <div className='flex-1 min-w-48 space-y-1 break-words'>
        <p>
          <span className='font-medium text-gray-600'>{name}</span> on {blog?.title ?? 'a deleted blog'}
        </p>
        <p className='text-gray-600'>{content}</p>
        <p className='text-xs text-gray-400'>{formatDate(createdAt)}</p>
      </div>
      <div className='flex items-center text-xs gap-3'>
        {isApproved ? (
          <Badge variant='success' size='sm'>Approved</Badge>
        ) : (
          <button
            onClick={() => runAction(approveComment)}
            disabled={inProgress}
            className='border px-2 py-1 rounded cursor-pointer hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed'
          >
            Approve
          </button>
        )}
        <button
          onClick={() => runAction(deleteComment)}
          disabled={inProgress}
          className='cursor-pointer hover:scale-110 transition-transform disabled:opacity-50 disabled:cursor-not-allowed'
          aria-label='Delete comment'
        >
          <img src={assets.bin_icon} alt='' className='w-5' />
        </button>
      </div>
    </li>
  )
}

function RecentComments({ comments, onUpdate }) {
  return (
    <section aria-label='Recent comments'>
      <div className='flex items-center gap-3 m-4 mt-6 text-gray-600'>
        <img src={assets.dashboard_icon_2} alt='' className='w-8' />
        <p className='font-semibold'>Recent Comments</p>
      </div>

      <div className='max-w-4xl shadow rounded-lg bg-white text-sm text-gray-500'>
        {comments.length === 0 ? (
          <p className='text-center py-8 text-gray-400'>No comments yet</p>
        ) : (
          <ul className='divide-y divide-gray-300'>
            {comments.map((comment) => (
              <RecentCommentItem key={comment._id} comment={comment} onUpdate={onUpdate} />
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

export default RecentComments
