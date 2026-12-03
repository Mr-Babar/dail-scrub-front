import { useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import Avatar from '../../components/Avatar/Avatar'
import { PositionBadge, RoleChips, StatusBadge } from '../../components/Badge/Badge'
import Button from '../../components/Button/Button'
import Can from '../../components/Can/Can'
import Input from '../../components/Input/Input'
import ConfirmDialog from '../../components/Modal/ConfirmDialog'
import Page, { PageCard } from '../../components/Page/Page'
import Pagination from '../../components/Pagination/Pagination'
import Select from '../../components/Select/Select'
import Table from '../../components/Table/Table'
import { branchSelected, selectSelectedBranchId } from '../../features/ui/uiSlice'
import { useDebounce } from '../../hooks/useDebounce'
import { usePosition } from '../../hooks/usePosition'
import { useToast } from '../../hooks/useToast'
import { useBranchOptions } from '../../queries/useBranches'
import { useToggleUserActive, useUsers } from '../../queries/useUsers'
import { formatDate } from '../../utils/formatDate'
import { getErrorMessage } from '../../utils/errors'
import { PERMISSIONS } from '../../utils/permissions'
import { POSITION_OPTIONS } from '../../utils/positions'
import UserFormModal from './UserFormModal'
import UserRolesModal from './UserRolesModal'

const PAGE_SIZE = 20
const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'deactivated', label: 'Deactivated' },
]

export default function UsersPage() {
  const dispatch = useDispatch()
  const toast = useToast()
  // Position is used only for branch scope (Company Admin sees every branch).
  const { isCompanyAdmin } = usePosition()
  const selectedBranchId = useSelector(selectSelectedBranchId)

  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [positionFilter, setPositionFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [formUser, setFormUser] = useState(undefined) // undefined = closed, null = create, object = edit
  const [confirmUser, setConfirmUser] = useState(null)
  const [rolesUser, setRolesUser] = useState(null)

  const debouncedSearch = useDebounce(search)
  const { data: branches = [] } = useBranchOptions({ enabled: isCompanyAdmin })
  const toggleActive = useToggleUserActive()

  const params = {
    page,
    page_size: PAGE_SIZE,
    search: debouncedSearch.trim(),
    position: positionFilter,
    // Branch Head is already limited to his own branch by the server.
    branch: isCompanyAdmin ? selectedBranchId : undefined,
    is_deactivated: statusFilter === '' ? undefined : statusFilter === 'deactivated',
    ordering: '-created_at',
  }
  const { data, isPending, isFetching, isError, error, refetch } = useUsers(params)

  const branchFilterOptions = useMemo(
    () => branches.map((b) => ({ value: b.id, label: b.name })),
    [branches],
  )

  // Any filter change goes back to page 1.
  const onSearch = (event) => {
    setSearch(event.target.value)
    setPage(1)
  }
  const onPosition = (event) => {
    setPositionFilter(event.target.value)
    setPage(1)
  }
  const onStatus = (event) => {
    setStatusFilter(event.target.value)
    setPage(1)
  }
  const onBranch = (event) => {
    dispatch(branchSelected(event.target.value))
    setPage(1)
  }

  const handleToggle = async () => {
    const target = confirmUser
    try {
      await toggleActive.mutateAsync({ id: target.id, deactivate: !target.is_deactivated })
      toast.success(target.is_deactivated ? 'User activated.' : 'User deactivated.')
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setConfirmUser(null)
    }
  }

  const columns = useMemo(
    () => [
      {
        key: 'name',
        header: 'Name',
        render: (row) => (
          <div className="cell-user">
            <Avatar name={row.name} size="sm" />
            <div>
              <div className="cell-user__name">{row.name}</div>
              <div className="cell-user__email">{row.email}</div>
            </div>
          </div>
        ),
      },
      { key: 'position', header: 'Position', render: (row) => <PositionBadge position={row.position} /> },
      { key: 'roles', header: 'Roles', render: (row) => <RoleChips roles={row.roles} /> },
      { key: 'branch', header: 'Branch', render: (row) => row.branch?.name ?? 'All branches' },
      {
        key: 'status',
        header: 'Status',
        render: (row) => <StatusBadge active={!row.is_deactivated} />,
      },
      { key: 'created_at', header: 'Created', render: (row) => formatDate(row.created_at) },
      {
        key: 'actions',
        header: <span className="sr-only">Actions</span>,
        className: 'cell-actions',
        render: (row) => {
          // `abilities` is calculated by the server for the logged-in user, so the
          // frontend never re-implements the rules. Hiding is still only cosmetic.
          const abilities = row.abilities ?? {}
          if (!abilities.edit && !abilities.deactivate && !abilities.manage_roles) return null
          return (
            <>
              {abilities.edit && (
                <Button variant="ghost" size="sm" onClick={() => setFormUser(row)}>
                  Edit
                </Button>
              )}
              {abilities.manage_roles && (
                <Button variant="ghost" size="sm" onClick={() => setRolesUser(row)}>
                  Roles
                </Button>
              )}
              {abilities.deactivate && (
                <Button
                  variant={row.is_deactivated ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => setConfirmUser(row)}
                >
                  {row.is_deactivated ? 'Activate' : 'Deactivate'}
                </Button>
              )}
            </>
          )
        },
      },
    ],
    [],
  )

  const closeForm = () => setFormUser(undefined)

  return (
    <Page
      section="Administration"
      title="Users"
      count={data?.count}
      subtitle={isCompanyAdmin ? 'People in all branches.' : 'People in your branch.'}
      actions={
        <Can permission={PERMISSIONS.USERS_CREATE}>
          <Button onClick={() => setFormUser(null)}>Add user</Button>
        </Can>
      }
    >
      <PageCard>
        <div className="toolbar">
          <Input
            className="toolbar__search"
            aria-label="Search users"
            type="search"
            placeholder="Search by name or email"
            value={search}
            onChange={onSearch}
          />
          <Select
            aria-label="Filter by position"
            placeholder="All positions"
            options={POSITION_OPTIONS}
            value={positionFilter}
            onChange={onPosition}
          />
          {isCompanyAdmin && (
            <Select
              aria-label="Filter by branch"
              placeholder="All branches"
              options={branchFilterOptions}
              value={selectedBranchId ?? ''}
              onChange={onBranch}
            />
          )}
          <Select
            aria-label="Filter by status"
            placeholder="Any status"
            options={STATUS_OPTIONS}
            value={statusFilter}
            onChange={onStatus}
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
              caption="Users"
              columns={columns}
              rows={data?.results}
              loading={isPending}
              busy={isFetching && !isPending}
              emptyMessage="No users match your filters."
            />
            <Pagination
              page={page}
              pageSize={PAGE_SIZE}
              count={data?.count ?? 0}
              onPageChange={setPage}
              noun="users"
            />
          </>
        )}
      </PageCard>

      {formUser !== undefined && <UserFormModal user={formUser} onClose={closeForm} />}
      {rolesUser && <UserRolesModal user={rolesUser} onClose={() => setRolesUser(null)} />}

      <ConfirmDialog
        open={Boolean(confirmUser)}
        title={confirmUser?.is_deactivated ? 'Activate user' : 'Deactivate user'}
        message={
          confirmUser?.is_deactivated
            ? `${confirmUser?.name} will be able to sign in again.`
            : `${confirmUser?.name} will be signed out and will not be able to sign in until you activate them again.`
        }
        confirmLabel={confirmUser?.is_deactivated ? 'Activate' : 'Deactivate'}
        danger={!confirmUser?.is_deactivated}
        loading={toggleActive.isPending}
        onConfirm={handleToggle}
        onCancel={() => setConfirmUser(null)}
      />
    </Page>
  )
}
