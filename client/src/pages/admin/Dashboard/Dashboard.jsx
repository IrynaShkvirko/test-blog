import React, { useState } from 'react'
import { assets } from '../../../assets/assets'
import { BlogTableItem, RecentComments } from '../../../components/admin'
import { Loader } from '../../../components/ui'
import { useAdminDashboard } from '../../../hooks'

const STATUS_OPTIONS = [
  { label: 'All statuses', value: 'all' },
  { label: 'Published', value: 'published' },
  { label: 'Unpublished', value: 'unpublished' }
]

function Dashboard() {
  const [status, setStatus] = useState('all')
  const { dashboardData, loading, isFetching, refetch } = useAdminDashboard(status)

  if (loading) {
    return <Loader />
  }

  return (
    <div className='flex-1 p-4 md:p-10 bg-blue-50/50 h-full min-h-full'>
      {/* Stats Cards */}
      <div className='flex flex-wrap gap-4'>
        <div className='flex items-center gap-4 bg-white p-4 min-w-58 rounded shadow cursor-pointer hover:scale-105 transition-all'>
          <img src={assets.dashboard_icon_1} alt='' />
          <div>
            <p className='text-xl font-semibold text-gray-600'>{dashboardData.blogs}</p>
            <p className='text-gray-400 font-light'>Blogs</p>
          </div>
        </div>

        <div className='flex items-center gap-4 bg-white p-4 min-w-58 rounded shadow cursor-pointer hover:scale-105 transition-all'>
          <img src={assets.dashboard_icon_2} alt='' />
          <div>
            <p className='text-xl font-semibold text-gray-600'>{dashboardData.comments}</p>
            <p className='text-gray-400 font-light'>Comments</p>
          </div>
        </div>

        <div className='flex items-center gap-4 bg-white p-4 min-w-58 rounded shadow cursor-pointer hover:scale-105 transition-all'>
          <img src={assets.dashboard_icon_3} alt='' />
          <div>
            <p className='text-xl font-semibold text-gray-600'>{dashboardData.drafts}</p>
            <p className='text-gray-400 font-light'>Drafts</p>
          </div>
        </div>
      </div>

      {/* Latest Blogs */}
      <div>
        <div className='flex flex-wrap items-center justify-between gap-3 max-w-4xl m-4 mx-0 mt-6 text-gray-600'>
          <div className='flex items-center gap-3 ml-4'>
            <img src={assets.dashboard_icon_4} alt='' />
            <p className='font-semibold'>Latest Blogs</p>
          </div>
          <select
            aria-label='Filter by status'
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className='border border-gray-300 rounded-md px-3 py-1.5 text-sm bg-white outline-none focus:border-primary'
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div
          aria-busy={isFetching}
          className={`relative max-w-4xl overflow-x-auto shadow rounded-lg scrollbar-hide bg-white ${isFetching ? 'opacity-50 pointer-events-none' : ''}`}
        >
          <table className='w-full text-sm text-gray-500'>
            <thead className='text-xs text-gray-600 text-left uppercase bg-gray-50'>
              <tr>
                <th scope='col' className='px-2 py-4 xl:px-6'>#</th>
                <th scope='col' className='px-2 py-4'>Blog Title</th>
                <th scope='col' className='px-2 py-4 max-sm:hidden'>Date</th>
                <th scope='col' className='px-2 py-4 max-sm:hidden'>Status</th>
                <th scope='col' className='px-2 py-4'>Actions</th>
              </tr>
            </thead>
            <tbody>
              {dashboardData.recentBlogs.length === 0 ? (
                <tr>
                  <td colSpan='5' className='text-center py-8 text-gray-400'>
                    {status === 'all' ? 'No blogs found' : `No ${status} blogs found`}
                  </td>
                </tr>
              ) : (
                dashboardData.recentBlogs.map((blog, index) => (
                  <BlogTableItem 
                    key={blog._id} 
                    blog={blog} 
                    onUpdate={refetch}
                    index={index + 1}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <RecentComments comments={dashboardData.recentComments} onUpdate={refetch} />
    </div>
  )
}

export default Dashboard
