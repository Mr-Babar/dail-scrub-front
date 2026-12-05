import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import Button from '../../components/Button/Button'
import Loader from '../../components/Loader/Loader'
import ConfirmDialog from '../../components/Modal/ConfirmDialog'
import Page from '../../components/Page/Page'
import { JobStatusBadge, ProgressBar } from '../../components/Scrub/ScrubParts'
import { usePermission } from '../../hooks/usePermission'
import { useToast } from '../../hooks/useToast'
import { queryKeys } from '../../queries/queryKeys'
import { RUNNING_STATUSES, useCancelScrubJob, useJobDownload, useScrubJob } from '../../queries/useScrub'
import { getErrorMessage } from '../../utils/errors'
import { formatDateTime } from '../../utils/formatDate'
import { PERMISSIONS } from '../../utils/permissions'
import { featureLabel, formatCount } from '../../utils/scrub'

const DOWNLOADS = [
  { type: 'clean', label: 'Good numbers', field: 'clean_count' },
  { type: 'flagged', label: 'Bad numbers', field: 'flagged_count' },
  { type: 'invalid', label: 'Invalid rows', field: 'invalid_count' },
  { type: 'error', label: 'Errors', field: 'error_count' },
  { type: 'all', label: 'All numbers', field: 'processed_count' },
]

function Stat({ label, value, tone }) {
  return (
    <article className={tone ? `card stat stat--${tone}` : 'card stat'}>
      <h2 className="card__label">{label}</h2>
      <p className="card__value">{formatCount(value)}</p>
    </article>
  )
}

export default function JobDetailPage() {
  const { jobId } = useParams()
  const toast = useToast()
  const queryClient = useQueryClient()
  const { data: job, isPending, isError, error } = useScrubJob(jobId)
  const cancel = useCancelScrubJob()
  const download = useJobDownload()
  const canDownload = usePermission(PERMISSIONS.SCRUB_JOBS_DOWNLOAD)
  const [confirmCancel, setConfirmCancel] = useState(false)

  // When the job finishes, the Data Bank and job list have new data.
  const lastStatus = useRef(null)
  useEffect(() => {
    const status = job?.status
    if (lastStatus.current && RUNNING_STATUSES.has(lastStatus.current) && !RUNNING_STATUSES.has(status)) {
      queryClient.invalidateQueries({ queryKey: queryKeys.bla.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.scrub.jobs.all })
    }
    lastStatus.current = status
  }, [job?.status, queryClient])

  if (isPending) return <Loader />
  if (isError) {
    return (
      <Page title="Scrub job">
        <div className="alert alert--error" role="alert">
          {getErrorMessage(error)}
        </div>
      </Page>
    )
  }

  const running = RUNNING_STATUSES.has(job.status)
  const finished = job.status === 'completed' || job.status === 'cancelled'
  const hasCost = 'from_api_count' in job

  const doCancel = () =>
    cancel.mutate(job.id, {
      onSuccess: () => {
        setConfirmCancel(false)
        toast.info('The job was cancelled. Numbers already checked are kept.')
      },
      onError: (err) => toast.error(getErrorMessage(err)),
    })

  const doDownload = (type) =>
    download.mutate({ id: job.id, type }, { onError: (err) => toast.error(getErrorMessage(err)) })

  return (
    <Page
      section="Scrub jobs"
      title={job.type === 'file' ? job.file?.original_name ?? 'File scrub' : 'Single number check'}
      subtitle={`Started ${formatDateTime(job.created_at)} by ${job.created_by?.name} · ${job.branch?.name}`}
      actions={
        <>
          <Link className="btn btn--secondary btn--md" to="/scrub/jobs">
            All jobs
          </Link>
          {job.can_cancel && (
            <Button variant="danger" onClick={() => setConfirmCancel(true)}>
              Cancel job
            </Button>
          )}
        </>
      }
    >
      <section className="panel job-head">
        <div className="job-head__row">
          <JobStatusBadge status={job.status} />
          {job.phone_column_name && <span className="text-muted">Column: {job.phone_column_name}</span>}
          <span className="text-muted">Checks: {job.features.map(featureLabel).join(', ')}</span>
        </div>
        {job.type === 'file' && (running || job.status === 'cancelled') && (
          <ProgressBar value={job.progress} label="Job progress" />
        )}
        {running && (
          <p className="text-muted text-small">
            {job.status === 'processing'
              ? `${formatCount(job.processed_count)} of ${formatCount(job.valid_count)} numbers checked. You can leave this page.`
              : 'Reading and cleaning the file…'}
          </p>
        )}
        {job.error_message && (
          <div className="alert alert--error" role="alert">
            {job.error_message}
          </div>
        )}
      </section>

      <h2 className="section-title">Cleaning</h2>
      <div className="card-grid stat-grid">
        <Stat label="Rows in file" value={job.total_rows} />
        <Stat label="Empty rows skipped" value={job.empty_count} />
        <Stat label="Invalid numbers" value={job.invalid_count} />
        <Stat label="Duplicates removed" value={job.duplicate_count} />
        <Stat label="Numbers to check" value={job.valid_count} />
      </div>

      <h2 className="section-title">Results</h2>
      <div className="card-grid stat-grid">
        <Stat label="Good" value={job.clean_count} tone="green" />
        <Stat label="Bad" value={job.flagged_count} tone="red" />
        <Stat label="Errors" value={job.error_count} />
        {hasCost && <Stat label="From database (free)" value={job.from_cache_count} />}
        {hasCost && <Stat label="From API (paid)" value={job.from_api_count} />}
      </div>

      {canDownload && (
        <section className="panel">
          <h2 className="section-title">Download (CSV)</h2>
          {!job.results_available ? (
            <p className="text-muted">The results were removed after the 7-day keep period.</p>
          ) : !finished ? (
            <p className="text-muted">Downloads are ready when the job is finished.</p>
          ) : (
            <div className="download-list">
              {DOWNLOADS.map((item) => (
                <Button
                  key={item.type}
                  variant="secondary"
                  disabled={!job[item.field] || download.isPending}
                  onClick={() => doDownload(item.type)}
                >
                  {item.label} ({formatCount(job[item.field])})
                </Button>
              ))}
            </div>
          )}
        </section>
      )}

      <ConfirmDialog
        open={confirmCancel}
        title="Cancel this job?"
        message="Checking stops after the current batch. Numbers already checked are kept."
        confirmLabel="Cancel job"
        cancelLabel="Keep running"
        danger
        loading={cancel.isPending}
        onConfirm={doCancel}
        onCancel={() => setConfirmCancel(false)}
      />
    </Page>
  )
}
