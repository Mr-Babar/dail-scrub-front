import { useState } from 'react'
import { useSelector } from 'react-redux'
import Button from '../../components/Button/Button'
import Page, { PageCard } from '../../components/Page/Page'
import Select from '../../components/Select/Select'
import Table from '../../components/Table/Table'
import { selectSelectedBranchId } from '../../features/ui/uiSlice'
import { useBlaUsage } from '../../queries/useBla'
import { getErrorMessage } from '../../utils/errors'
import { formatDate } from '../../utils/formatDate'
import { formatCount } from '../../utils/scrub'

const DAY_OPTIONS = [
  { value: '7', label: 'Last 7 days' },
  { value: '30', label: 'Last 30 days' },
  { value: '90', label: 'Last 90 days' },
]

const COLUMNS = [
  { key: 'day', header: 'Day', render: (row) => formatDate(row.day) },
  { key: 'calls', header: 'API calls', render: (row) => formatCount(row.calls) },
  { key: 'numbers', header: 'Numbers sent (paid)', render: (row) => formatCount(row.numbers_sent) },
  { key: 'failed', header: 'Failed calls', render: (row) => formatCount(row.failed_calls) },
  { key: 'avg', header: 'Average time', render: (row) => `${formatCount(row.avg_duration_ms)} ms` },
]

export default function UsagePage() {
  const branch = useSelector(selectSelectedBranchId)
  const [days, setDays] = useState('30')
  const { data, isPending, isFetching, isError, error, refetch } = useBlaUsage({ days, branch })

  return (
    <Page section="Blacklist Alliance" title="BLA API usage" subtitle="Paid Blacklist Alliance API calls. Numbers found in the database cost nothing and are not counted here.">
      <div className="toolbar">
        <Select aria-label="Period" options={DAY_OPTIONS} value={days} onChange={(event) => setDays(event.target.value)} />
      </div>
      <div className="card-grid stat-grid">
        <article className="card stat">
          <h2 className="card__label">API calls</h2>
          <p className="card__value">{formatCount(data?.totals.calls)}</p>
        </article>
        <article className="card stat">
          <h2 className="card__label">Numbers sent (paid)</h2>
          <p className="card__value">{formatCount(data?.totals.numbers_sent)}</p>
        </article>
        <article className="card stat stat--red">
          <h2 className="card__label">Failed calls</h2>
          <p className="card__value">{formatCount(data?.totals.failed_calls)}</p>
        </article>
      </div>
      {isError ? (
        <div className="alert alert--error" role="alert">
          {getErrorMessage(error)}{' '}
          <Button variant="secondary" size="sm" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      ) : (
        <PageCard>
          <Table
            caption="API usage per day"
            columns={COLUMNS}
            rows={data?.per_day}
            rowKey="day"
            loading={isPending}
            busy={isFetching && !isPending}
            emptyMessage="No API calls in this period."
          />
        </PageCard>
      )}
    </Page>
  )
}
