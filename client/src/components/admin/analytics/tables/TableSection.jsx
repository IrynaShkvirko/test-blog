import TopViewedTable from './TopViewedTable'
import TopCommentedTable from './TopCommentedTable'
import RecentCommentsTable from './RecentCommentsTable'

function TableSection({ topViewed, topCommented, lastComments, loading = false }) {
  return (
    <div className='space-y-4'>
      <div className='grid grid-cols-1 lg:grid-cols-2 gap-4'>
        <TopViewedTable data={topViewed ?? []} loading={loading} />
        <TopCommentedTable data={topCommented ?? []} loading={loading} />
      </div>
      <RecentCommentsTable data={lastComments ?? []} loading={loading} />
    </div>
  )
}

export default TableSection
