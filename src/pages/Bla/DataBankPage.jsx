import { useMemo, useState } from 'react'
import { useSelector } from 'react-redux'
import Button from '../../components/Button/Button'
import Input from '../../components/Input/Input'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Page, { PageCard } from '../../components/Page/Page'
import { ResultBadge } from '../../components/Scrub/ScrubParts'
import Select from '../../components/Select/Select'
import Table from '../../components/Table/Table'
import { selectSelectedBranchId } from '../../features/ui/uiSlice'
import { useDebounce } from '../../hooks/useDebounce'
import { usePermission } from '../../hooks/usePermission'
import { usePosition } from '../../hooks/usePosition'
import { useToast } from '../../hooks/useToast'
import { useAreaCodes, useBankPage, useBankSummary, useCreateExport } from '../../queries/useBla'
import { getErrorMessage } from '../../utils/errors'
import { formatDateTime } from '../../utils/formatDate'
import { PERMISSIONS } from '../../utils/permissions'
import { formatCount } from '../../utils/scrub'
import ExportsPanel from './ExportsPanel'

const LIMIT = 50
const STATUS_OPTIONS = [
  { value: 'clean', label: 'Good' },
  { value: 'flagged', label: 'Bad' },
]

const COLUMNS = [
  { key: 'phone', header: 'Phone', render: (row) => <span className="mono">{row.phone}</span> },
  { key: 'status', header: 'Latest status', render: (row) => <ResultBadge status={row.status} /> },
  { key: 'reason', header: 'Reason', render: (row) => row.reason || '—' },
  { key: 'country', header: 'Country', render: (row) => row.country || '—' },
  { key: 'first', header: 'First checked', render: (row) => formatDateTime(row.first_checked_at) },
  { key: 'last', header: 'Last checked', render: (row) => formatDateTime(row.last_checked_at) },
]

export default function DataBankPage() {
  const toast = useToast()
  const { isCompanyAdmin } = usePosition()
  const branch = useSelector(selectSelectedBranchId) // Company Admin: none = whole company
  const canDownload = usePermission(PERMISSIONS.BLA_BANK_DOWNLOAD)
  const [filters, setFilters] = useState({ status: '', area_code: '' })
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search.replace(/\D/g, ''))
  // Cursor pages: the stack holds the `after` value of every page we visited.
  const [cursors, setCursors] = useState([''])
  const after = cursors[cursors.length - 1]

  const scope = { branch, area_code: filters.area_code }
  const listParams = { ...scope, status: filters.status, search: debouncedSearch, after, limit: LIMIT }
  const { data, isPending, isFetching, isError, error, refetch } = useBankPage(listParams)
  const { data: summary } = useBankSummary(scope)
  const { data: areas = [] } = useAreaCodes({ branch })
  const exportBank = useCreateExport()

  const areaOptions = useMemo(
    () => areas.map((a) => ({ value: a.area_code, label: `${a.area_code} (${formatCount(a.total)})` })),
    [areas],
  )

  const resetPages = () => setCursors([''])
  const setFilter = (name) => (event) => {
    setFilters((previous) => ({ ...previous, [name]: event.target.value }))
    resetPages()
  }

  const doExport = () =>
    exportBank.mutate(
      {
        branch: branch || undefined,
        status: filters.status || undefined,
        area_codes: filters.area_code ? [filters.area_code] : [],
      },
      {
        onSuccess: () => toast.success('Your file is being prepared. It appears under "My exports" when ready.'),
        onError: (err) => toast.error(getErrorMessage(err)),
      },
    )

  const scopeLabel = isCompanyAdmin ? (branch ? 'this branch' : 'the whole company') : 'your branch'

  return (
    <Page
      section="Blacklist Alliance"
      title="Data Bank"
      subtitle={`Every number ${scopeLabel} has checked with BLA, with its latest status. Never deleted.`}
      actions={
        canDownload && (
          <Button
            variant="secondary"
            onClick={doExport}
            loading={exportBank.isPending}
            title="Builds a CSV with the current status and area code filters"
          >
            Export CSV
          </Button>
        )
      }
    >
      <div className="card-grid stat-grid">
        <article className="card stat">
          <h2 className="card__label">Total numbers</h2>
          <p className="card__value">{formatCount(summary?.total)}</p>
        </article>
        <article className="card stat stat--green">
          <h2 className="card__label">Good</h2>
          <p className="card__value">{formatCount(summary?.clean)}</p>
        </article>
        <article className="card stat stat--red">
          <h2 className="card__label">Bad</h2>
          <p className="card__value">{formatCount(summary?.flagged)}</p>
        </article>
      </div>

      {canDownload && <ExportsPanel />}

      <PageCard>
        <div className="toolbar">
          <Input
            className="toolbar__search"
            aria-label="Search number"
            inputMode="numeric"
            placeholder="Number or its first digits"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              resetPages()
            }}
          />
          <Select aria-label="Status" placeholder="All statuses" options={STATUS_OPTIONS} value={filters.status} onChange={setFilter('status')} />
          <Select aria-label="Area code" placeholder="All area codes" options={areaOptions} value={filters.area_code} onChange={setFilter('area_code')} />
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
              caption="Data Bank"
              columns={COLUMNS}
              rows={data?.results}
              rowKey="phone"
              loading={isPending}
              busy={isFetching && !isPending}
              emptyMessage="No numbers yet."
            />
            <nav className="pagination" aria-label="Pages">
              <p className="pagination__info">Page {cursors.length}</p>
              <div className="pagination__buttons">
                <button
                  type="button"
                  className="pagination__arrow"
                  aria-label="Previous page"
                  disabled={cursors.length <= 1}
                  onClick={() => setCursors((c) => c.slice(0, -1))}
                >
                  <ChevronLeft aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="pagination__arrow"
                  aria-label="Next page"
                  disabled={!data?.next_after || isFetching}
                  onClick={() => setCursors((c) => [...c, data.next_after])}
                >
                  <ChevronRight aria-hidden="true" />
                </button>
              </div>
            </nav>
          </>
        )}
      </PageCard>
    </Page>
  )
}
