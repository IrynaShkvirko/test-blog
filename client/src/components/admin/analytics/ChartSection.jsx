import React from 'react'
import {
  CategoryDistributionChart,
  CommentActivityChart,
  PublicationsChart,
  ViewsByCategoryChart,
  ViewsOverTimeChart,
} from './charts'

function ChartCard({ title, children }) {
  return (
    <div className='bg-white border border-gray-100 rounded-lg shadow-sm p-4 min-w-0'>
      <h2 className='font-semibold text-gray-700 mb-4'>{title}</h2>
      {children}
    </div>
  )
}

function ChartSection({
  viewsOverTime,
  publications,
  categoryDistribution,
  commentActivity,
  viewsByCategory,
  loading,
  onPointClick,
  onCategoryClick,
}) {
  return (
    <div className='grid grid-cols-1 lg:grid-cols-2 gap-4'>
      <ChartCard title='Views Over Time'>
        <ViewsOverTimeChart data={viewsOverTime} loading={loading} onPointClick={onPointClick} />
      </ChartCard>
      <ChartCard title='Publications Over Time'>
        <PublicationsChart data={publications} loading={loading} />
      </ChartCard>
      <ChartCard title='Category Distribution'>
        <CategoryDistributionChart data={categoryDistribution} loading={loading} onCategoryClick={onCategoryClick} />
      </ChartCard>
      <ChartCard title='Comment Activity'>
        <CommentActivityChart data={commentActivity} loading={loading} />
      </ChartCard>
      <ChartCard title='Views by Category'>
        <ViewsByCategoryChart data={viewsByCategory} loading={loading} />
      </ChartCard>
    </div>
  )
}

export default ChartSection
