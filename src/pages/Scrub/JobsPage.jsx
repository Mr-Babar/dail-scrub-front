import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Button from '../../components/Button/Button'
import Page, { PageCard } from '../../components/Page/Page'
import Pagination from '../../components/Pagination/Pagination'
import { JobStatusBadge, ProgressBar } from '../../components/Scrub/ScrubParts'
import Select from '../../components/Select/Select'
import Table from '../../components/Table/Table'
import { selectSelectedBranchId } from '../../features/ui/uiSlice'
import { usePermission } from '../../hooks/usePermission'
import { RUNNING_STATUSES, useScrubJobs } from '../../queries/useScrub'
import { getErrorMessage } from '../../utils/errors'
import { formatDateTime } from '../../utils/formatDate'
import { PERMISSIONS } from '../../utils/permissions'
import { formatCount } from '../../utils/scrub'

const PAGE_SIZE = 20
const STATUS_OPTIONS = [
  { value: 'pending', label: 'Waiting' },
  { value: 'cleaning', label: 'Reading file' },
  { value: 'processing', label: 'Checking' },
  { value: 'completed', label: 'Completed' },
  { value: 'failed', label: 'Failed' },
  { value: 'cancelled', label: 'Cancelled' },
]
const TYPE_OPTIONS = [
  { value: 'file', label: 'File' },
  { value: 'single', label: 'Single number' },
]

export default function JobsPage() {
  const branch = useSelector(selectSelectedBranchId) // Company Admin top-bar choice
  const seesBranch = usePermission(PERMISSIONS.SCRUB_JOBS_VIEW)
  const [page, setPage] = useState(1)
  const [filters, setFilters] = useState({ status: '', type: '' })
  const { data, isPending, isFetching, isError, error, refetch } = useScrubJobs({
    page,
    page_size: PAGE_SIZE,
    branch,
    ...filters,
  })

  const setFilter = (name) => (event) => {
    setFilters((previous) => ({ ...previous, [name]: event.target.value }))
    setPage(1)
  }

  const columns = useMemo(
    () => [
      {
        key: 'created_at',
        header: 'Started',
        render: (job) => (
          <Link to={`/scrub/jobs/${job.id}`} className="nowrap">
            {formatDateTime(job.created_at)}
          </Link>
        ),
      },
      {
        key: 'what',
        header: 'What',
        render: (job) =>
          job.type === 'file' ? (
            <span title={job.file?.original_name}>{job.file?.original_name ?? 'File'}</span>
          ) : (
            <span className="text-muted">Single number</span>
          ),
      },
      {
        key: 'status',
        header: 'Status',
        render: (job) =>
          RUNNING_STATUSES.has(job.status) && job.type === 'file' ? (
            <div className="job-progress">
              <JobStatusBadge status={job.status} />
              <ProgressBar value={job.progress} label="Progress" />
            </div>
          ) : (
            <JobStatusBadge status={job.status} />
          ),
      },
      { key: 'valid', header: 'Numbers', render: (job) => formatCount(job.valid_count) },
      { key: 'clean', header: 'Good', render: (job) => formatCount(job.clean_count) },
      { key: 'flagged', header: 'Bad', render: (job) => formatCount(job.flagged_count) },
      { key: 'by', header: 'Started by', render: (job) => job.created_by?.name },
      { key: 'branch', header: 'Branch', render: (job) => job.branch?.name },
    ],
    [],
  )

  return (
    <Page
      section="Scrubbing"
      title="Scrub jobs"
      count={data?.count}
      subtitle={
        seesBranch
          ? 'Every single search and file scan of your branch. Results are kept for 7 days.'
          : 'Your single searches and file scans. Results are kept for 7 days.'
      }
    >
      <PageCard>
        <div className="toolbar">
          <Select aria-label="Status" placeholder="All statuses" options={STATUS_OPTIONS} value={filters.status} onChange={setFilter('status')} />
          <Select aria-label="Type" placeholder="All types" options={TYPE_OPTIONS} value={filters.type} onChange={setFilter('type')} />
        </div>
        {isError ? (
          <div className="alert alert--error" role="alert">
            {getErrorMessage(error)}{' '}
            <Button variant="secondary" size="sm" onClick={() => refetch()}>
              Retry
            </Button>
          </div>
        ) : (
          <>
            <Table
              caption="Scrub jobs"
              columns={columns}
              rows={data?.results}
              loading={isPending}
              busy={isFetching && !isPending}
              emptyMessage="No scrub jobs yet."
            />
            <Pagination page={page} pageSize={PAGE_SIZE} count={data?.count ?? 0} onPageChange={setPage} noun="jobs" />
          </>
        )}
      </PageCard>
    </Page>
  )
}
