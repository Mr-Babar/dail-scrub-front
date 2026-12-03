import { useCallback, useMemo, useState } from 'react'
import Badge from '../../components/Badge/Badge'
import Button from '../../components/Button/Button'
import Input from '../../components/Input/Input'
import Page, { PageCard } from '../../components/Page/Page'
import Pagination from '../../components/Pagination/Pagination'
import Select from '../../components/Select/Select'
import Table from '../../components/Table/Table'
import { usePosition } from '../../hooks/usePosition'
import { useAuditLogs } from '../../queries/useAudit'
import { useBranchOptions } from '../../queries/useBranches'
import { usePermissionMap } from '../../queries/useRbac'
import { getErrorMessage } from '../../utils/errors'
import { formatDateTime } from '../../utils/formatDate'
import { AUDIT_ACTION_OPTIONS, getAuditActionLabel } from '../../utils/permissions'
import AuditChanges from './AuditChanges'

const PAGE_SIZE = 25

const ACTION_TONES = {
  created: 'green',
  granted: 'green',
  assigned: 'green',
  activated: 'green',
  revoked: 'red',
  unassigned: 'red',
  deleted: 'red',
  deactivated: 'red',
  permission_auto_removed: 'red',
  updated: 'blue',
  password_changed: 'purple',
}
const toneFor = (action) => ACTION_TONES[action.split('.').pop()] ?? 'neutral'

const EMPTY_FILTERS = { action: '', branch: '', date_from: '', date_to: '' }

export default function AuditPage() {
  // Position only decides the branch filter: Company Admin can look at any branch,
  // anyone else given `audit.view` already sees only their own branch (server side).
  const { isCompanyAdmin } = usePosition()
  const [page, setPage] = useState(1)
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [expanded, setExpanded] = useState(() => new Set())

  const dateError =
    filters.date_from && filters.date_to && filters.date_from > filters.date_to
      ? '"From" must be before "To".'
      : undefined

  const { data: branches = [] } = useBranchOptions({ enabled: isCompanyAdmin })
  const { data: permissionNames } = usePermissionMap()
  const { data, isPending, isFetching, isError, error, refetch } = useAuditLogs({
    page,
    page_size: PAGE_SIZE,
    ...filters,
    // An impossible range is not sent: keep showing results from "From" onwards.
    date_to: dateError ? '' : filters.date_to,
  })

  const branchOptions = useMemo(
    () => branches.map((branch) => ({ value: branch.id, label: branch.name })),
    [branches],
  )

  const setFilter = (name) => (event) => {
    setFilters((previous) => ({ ...previous, [name]: event.target.value }))
    setPage(1)
  }
  const clearFilters = () => {
    setFilters(EMPTY_FILTERS)
    setPage(1)
  }
  const hasFilters = Object.values(filters).some(Boolean)

  const toggleRow = useCallback((id) => {
    setExpanded((previous) => {
      const next = new Set(previous)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  const columns = useMemo(
    () => [
      {
        key: 'created_at',
        header: 'When',
        render: (row) => <span className="nowrap">{formatDateTime(row.created_at)}</span>,
      },
      {
        key: 'action',
        header: 'Action',
        render: (row) => <Badge tone={toneFor(row.action)}>{getAuditActionLabel(row.action)}</Badge>,
      },
      {
        key: 'actor',
        header: 'Done by',
        render: (row) => row.actor?.email ?? <span className="text-muted">System</span>,
      },
      {
        key: 'target',
        header: 'Changed',
        render: (row) => (
          <div>
            <div>{row.target_repr || row.target_id || '—'}</div>
            <div className="text-muted text-small">{row.target_type}</div>
          </div>
        ),
      },
      { key: 'branch', header: 'Branch', render: (row) => row.branch?.name ?? '—' },
      {
        key: 'details',
        header: <span className="sr-only">Details</span>,
        className: 'cell-actions',
        render: (row) => (
          <Button
            variant="ghost"
            size="sm"
            aria-expanded={expanded.has(row.id)}
            onClick={() => toggleRow(row.id)}
          >
            {expanded.has(row.id) ? 'Hide' : 'Details'}
          </Button>
        ),
      },
    ],
    [expanded, toggleRow],
  )

  return (
    <Page section="Administration" title="Audit log" subtitle="Every change to users, branches, roles and features. Records cannot be edited.">
      <PageCard>
        <div className="toolbar">
          <Select
            aria-label="Filter by action"
            placeholder="All actions"
            options={AUDIT_ACTION_OPTIONS}
            value={filters.action}
            onChange={setFilter('action')}
          />
          {isCompanyAdmin && (
            <Select
              aria-label="Filter by branch"
              placeholder="All branches"
              options={branchOptions}
              value={filters.branch}
              onChange={setFilter('branch')}
            />
          )}
          <Input
            aria-label="From date"
            type="date"
            value={filters.date_from}
            max={filters.date_to || undefined}
            onChange={setFilter('date_from')}
          />
          <Input
            aria-label="To date"
            type="date"
            value={filters.date_to}
            min={filters.date_from || undefined}
            onChange={setFilter('date_to')}
            error={dateError}
          />
          {hasFilters && (
            <Button variant="ghost" onClick={clearFilters}>
              Clear filters
            </Button>
          )}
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
              caption="Audit log"
              columns={columns}
              rows={data?.results}
              loading={isPending}
              busy={isFetching && !isPending}
              emptyMessage={hasFilters ? 'No records match your filters.' : 'No changes recorded yet.'}
              isExpanded={(row) => expanded.has(row.id)}
              renderExpanded={(row) => (
                <AuditChanges changes={row.changes} permissionNames={permissionNames} ip={row.ip} />
              )}
            />
            <Pagination
              page={page}
              pageSize={PAGE_SIZE}
              count={data?.count ?? 0}
              onPageChange={setPage}
              noun="records"
            />
          </>
        )}
      </PageCard>
    </Page>
  )
}
