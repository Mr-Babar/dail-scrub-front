import { useState } from 'react'
import { useSelector } from 'react-redux'
import Button from '../../components/Button/Button'
import Page, { PageCard } from '../../components/Page/Page'
import Select from '../../components/Select/Select'
import Table from '../../components/Table/Table'
import { selectSelectedBranchId } from '../../features/ui/uiSlice'
import { useBlaUsage } from '../../queries/useBla'
import { useTcpaUsage } from '../../queries/useTcpa'
import { getErrorMessage } from '../../utils/errors'
import { formatDate } from '../../utils/formatDate'
import { formatCount } from '../../utils/scrub'

const DAY_OPTIONS = [
  { value: '7', label: 'Last 7 days' },
  { value: '30', label: 'Last 30 days' },
  { value: '90', label: 'Last 90 days' },
]

// One tab per paid API. Both answer the same shape: {days, totals, per_day}.
const PROVIDERS = [
  {
    key: 'bla',
    label: 'BLA',
    callsLabel: 'API calls',
    note: 'Paid Blacklist Alliance API calls.',
  },
  {
    key: 'tcpa',
    label: 'TCPA Litigator',
    callsLabel: 'API requests',
    note: 'Paid TCPA Litigator requests (single searches, lists and queued jobs). Checking whether a queued job is ready is free and not counted.',
  },
]

const columnsFor = (provider) => [
  { key: 'day', header: 'Day', render: (row) => formatDate(row.day) },
  { key: 'calls', header: provider.callsLabel, render: (row) => formatCount(row.calls) },
  { key: 'numbers', header: 'Numbers sent (paid)', render: (row) => formatCount(row.numbers_sent) },
  { key: 'failed', header: 'Failed', render: (row) => formatCount(row.failed_calls) },
  { key: 'avg', header: 'Average time', render: (row) => `${formatCount(row.avg_duration_ms)} ms` },
]

export default function UsagePage() {
  const branch = useSelector(selectSelectedBranchId)
  const [days, setDays] = useState('30')
  const [tab, setTab] = useState('bla')
  const provider = PROVIDERS.find((item) => item.key === tab)
  // Only the open tab is loaded.
  const bla = useBlaUsage({ days, branch }, { enabled: tab === 'bla' })
  const tcpa = useTcpaUsage({ days, branch }, { enabled: tab === 'tcpa' })
  const { data, isPending, isFetching, isError, error, refetch } = tab === 'bla' ? bla : tcpa

  return (
    <Page
      section="Scrubbing"
      title="API usage"
      subtitle="Paid API usage per check. Numbers found in the database cost nothing and are not counted here."
    >
      <div className="tabs" role="tablist">
        {PROVIDERS.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={tab === item.key}
            className={tab === item.key ? 'tabs__tab tabs__tab--active' : 'tabs__tab'}
            onClick={() => setTab(item.key)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="toolbar">
        <Select aria-label="Period" options={DAY_OPTIONS} value={days} onChange={(event) => setDays(event.target.value)} />
        <span className="text-muted text-small">{provider.note}</span>
      </div>
      <div className="card-grid stat-grid">
        <article className="card stat">
          <h2 className="card__label">{provider.callsLabel}</h2>
          <p className="card__value">{formatCount(data?.totals.calls)}</p>
        </article>
        <article className="card stat">
          <h2 className="card__label">Numbers sent (paid)</h2>
          <p className="card__value">{formatCount(data?.totals.numbers_sent)}</p>
        </article>
        <article className="card stat stat--red">
          <h2 className="card__label">Failed</h2>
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
            caption={`${provider.label} API usage per day`}
            columns={columnsFor(provider)}
            rows={data?.per_day}
            rowKey="day"
            loading={isPending}
            busy={isFetching && !isPending}
            emptyMessage="No paid API calls in this period."
          />
        </PageCard>
      )}
    </Page>
  )
}
