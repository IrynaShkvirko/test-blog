import Button from '../../ui/Button'
import KpiCard from './KpiCard'

const num = (n) => (n ?? 0).toLocaleString('en-US')

// Maps the `kpis` object from GET /api/admin/analytics/kpis to the 6 cards.
const toCards = (k = {}) => {
  const { totalViews, totalBlogs, totalComments, avgEngagement, approvalRate, mostActiveCategory } = k
  return [
    { label: 'Total Views', value: num(totalViews?.value), trend: totalViews?.trend ?? null },
    {
      label: 'Total Blogs',
      value: num(totalBlogs?.value),
      subText: `${num(totalBlogs?.published)} published, ${num(totalBlogs?.drafts)} drafts`,
      trend: totalBlogs?.trend ?? null
    },
    {
      label: 'Total Comments',
      value: num(totalComments?.value),
      subText: `${num(totalComments?.approved)} approved, ${num(totalComments?.pending)} pending`,
      trend: totalComments?.trend ?? null
    },
    { label: 'Avg Engagement', value: `${num(avgEngagement?.value)}%`, trend: avgEngagement?.trend ?? null },
    { label: 'Approval Rate', value: `${num(approvalRate?.value)}%`, trend: approvalRate?.trend ?? null },
    {
      label: 'Most Active Category',
      value: mostActiveCategory?.value || '—',
      subText: mostActiveCategory?.value ? `${num(mostActiveCategory.count)} posts` : 'No data yet'
    }
  ]
}

function KpiSection({ kpis, loading = false, error, onRetry }) {
  if (error) {
    return (
      <div className='bg-white border border-gray-100 rounded-lg p-6 text-center'>
        <p className='text-red-500 text-sm'>Failed to load KPIs.</p>
        {onRetry && (
          <Button size='sm' className='mt-3' onClick={onRetry}>
            Retry
          </Button>
        )}
      </div>
    )
  }

  return (
    <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4'>
      {toCards(kpis ?? undefined).map((card) => (
        <KpiCard key={card.label} {...card} loading={loading} />
      ))}
    </div>
  )
}

export default KpiSection
