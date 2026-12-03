import { useMemo, useState } from 'react'
import { StatusBadge } from '../../components/Badge/Badge'
import Button from '../../components/Button/Button'
import Input from '../../components/Input/Input'
import Page, { PageCard } from '../../components/Page/Page'
import Pagination from '../../components/Pagination/Pagination'
import Select from '../../components/Select/Select'
import Table from '../../components/Table/Table'
import { useDebounce } from '../../hooks/useDebounce'
import { useBranches } from '../../queries/useBranches'
import { getErrorMessage } from '../../utils/errors'
import { formatDate } from '../../utils/formatDate'
import BranchFormModal from './BranchFormModal'

const PAGE_SIZE = 20
const STATUS_OPTIONS = [
  { value: 'true', label: 'Active' },
  { value: 'false', label: 'Inactive' },
]

export default function BranchesPage() {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [formBranch, setFormBranch] = useState(undefined) // undefined = closed, null = create, object = edit

  const debouncedSearch = useDebounce(search)
  const { data, isPending, isFetching, isError, error, refetch } = useBranches({
    page,
    page_size: PAGE_SIZE,
    search: debouncedSearch.trim(),
    is_active: statusFilter,
  })

  const columns = useMemo(
    () => [
      { key: 'name', header: 'Name', render: (row) => <strong>{row.name}</strong> },
      { key: 'address', header: 'Address', render: (row) => row.address || '—' },
      { key: 'phone', header: 'Phone', render: (row) => row.phone || '—' },
      {
        key: 'status',
        header: 'Status',
        render: (row) => <StatusBadge active={row.is_active} inactiveLabel="Inactive" />,
      },
      { key: 'created_at', header: 'Created', render: (row) => formatDate(row.created_at) },
      {
        key: 'actions',
        header: <span className="sr-only">Actions</span>,
        className: 'cell-actions',
        render: (row) => (
          <Button variant="ghost" size="sm" onClick={() => setFormBranch(row)}>
            Edit
          </Button>
        ),
      },
    ],
    [],
  )

  return (
    <Page
      section="Administration"
      title="Branches"
      count={data?.count}
      subtitle="Every branch has its own users and its own data."
      actions={<Button onClick={() => setFormBranch(null)}>Add branch</Button>}
    >
      <PageCard>
        <div className="toolbar">
          <Input
            className="toolbar__search"
            aria-label="Search branches"
            type="search"
            placeholder="Search by name"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
          />
          <Select
            aria-label="Filter by status"
            placeholder="Any status"
            options={STATUS_OPTIONS}
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value)
              setPage(1)
            }}
          />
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
              caption="Branches"
              columns={columns}
              rows={data?.results}
              loading={isPending}
              busy={isFetching && !isPending}
              emptyMessage="No branches found."
            />
            <Pagination
              page={page}
              pageSize={PAGE_SIZE}
              count={data?.count ?? 0}
              onPageChange={setPage}
              noun="branches"
            />
          </>
        )}
      </PageCard>

      {formBranch !== undefined && (
        <BranchFormModal branch={formBranch} onClose={() => setFormBranch(undefined)} />
      )}
    </Page>
  )
}
