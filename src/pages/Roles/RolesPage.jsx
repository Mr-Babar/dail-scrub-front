import { useMemo, useState } from 'react'
import Badge, { PositionBadge } from '../../components/Badge/Badge'
import Button from '../../components/Button/Button'
import Can from '../../components/Can/Can'
import Input from '../../components/Input/Input'
import ConfirmDialog from '../../components/Modal/ConfirmDialog'
import Page, { PageCard } from '../../components/Page/Page'
import Pagination from '../../components/Pagination/Pagination'
import Select from '../../components/Select/Select'
import Table from '../../components/Table/Table'
import { useAuth } from '../../hooks/useAuth'
import { useDebounce } from '../../hooks/useDebounce'
import { usePosition } from '../../hooks/usePosition'
import { useToast } from '../../hooks/useToast'
import { useBranchOptions } from '../../queries/useBranches'
import { useDeleteRole, useRoles } from '../../queries/useRbac'
import { getErrorMessage, normalizeError } from '../../utils/errors'
import { PERMISSIONS } from '../../utils/permissions'
import { ROLE_POSITION_OPTIONS } from '../../utils/positions'
import RoleFormModal from './RoleFormModal'

const PAGE_SIZE = 20
const TABS = [
  { value: 'company', label: 'Company roles' },
  { value: 'branch', label: 'Branch roles' },
]

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`

export default function RolesPage() {
  const toast = useToast()
  const { user } = useAuth()
  // Position only decides the branch filter (Company Admin sees every branch).
  const { isCompanyAdmin } = usePosition()

  const [tab, setTab] = useState('company')
  // Company roles are Company Admin business: a Branch Head only ever sees his branch roles.
  const activeTab = isCompanyAdmin ? tab : 'branch'
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [positionFilter, setPositionFilter] = useState('')
  const [branchFilter, setBranchFilter] = useState('')
  // undefined = closed, null = create, {role, readOnly} = edit / view
  const [form, setForm] = useState(undefined)
  const [confirmRole, setConfirmRole] = useState(null)

  const debouncedSearch = useDebounce(search)
  const { data: branches = [] } = useBranchOptions({ enabled: isCompanyAdmin })
  const deleteRole = useDeleteRole()

  const { data, isPending, isFetching, isError, error, refetch } = useRoles({
    page,
    page_size: PAGE_SIZE,
    search: debouncedSearch.trim(),
    scope: activeTab,
    position: activeTab === 'company' ? positionFilter : undefined,
    // Branch Head: the server already shows only his own branch.
    branch: activeTab === 'branch' && isCompanyAdmin ? branchFilter : undefined,
  })

  const branchOptions = useMemo(
    () => branches.map((branch) => ({ value: branch.id, label: branch.name })),
    [branches],
  )

  const changeTab = (value) => {
    setTab(value)
    setPage(1)
  }
  const onFilter = (setter) => (event) => {
    setter(event.target.value)
    setPage(1)
  }

  const handleDelete = async () => {
    const target = confirmRole
    try {
      await deleteRole.mutateAsync(target.id)
      toast.success(`Role "${target.name}" deleted.`)
    } catch (err) {
      const { code, details } = normalizeError(err)
      if (code === 'role_in_use') {
        const count = details.user_count ?? target.user_count
        toast.error(
          `"${target.name}" is still given to ${plural(count, 'user')}. Take it away from them first.`,
        )
      } else {
        toast.error(getErrorMessage(err))
      }
    } finally {
      setConfirmRole(null)
    }
  }

  const columns = useMemo(
    () => [
      {
        key: 'name',
        header: 'Role',
        render: (row) => (
          <div>
            <div className="role-name">
              <strong>{row.name}</strong>
              {row.is_system && (
                <Badge tone="blue" title="Standard role: can be edited, never deleted">
                  Standard
                </Badge>
              )}
            </div>
            {row.description && <div className="text-muted text-small">{row.description}</div>}
          </div>
        ),
      },
      { key: 'position', header: 'For', render: (row) => <PositionBadge position={row.position} /> },
      {
        key: 'scope',
        header: 'Where',
        render: (row) => (row.scope === 'company' ? 'All branches' : row.branch?.name ?? '—'),
      },
      {
        key: 'permissions',
        header: 'Permissions',
        render: (row) => plural(row.permissions.length, 'permission'),
      },
      { key: 'user_count', header: 'Users', render: (row) => row.user_count },
      {
        key: 'actions',
        header: <span className="sr-only">Actions</span>,
        className: 'cell-actions',
        render: (row) => {
          // `abilities` comes from the server for the logged-in user.
          const abilities = row.abilities ?? {}
          return (
            <>
              {abilities.edit ? (
                <Button variant="ghost" size="sm" onClick={() => setForm({ role: row, readOnly: false })}>
                  Edit
                </Button>
              ) : (
                <Button variant="ghost" size="sm" onClick={() => setForm({ role: row, readOnly: true })}>
                  View
                </Button>
              )}
              {abilities.delete && (
                <Button variant="ghost" size="sm" onClick={() => setConfirmRole(row)}>
                  Delete
                </Button>
              )}
            </>
          )
        },
      },
    ],
    [],
  )

  const subtitle = isCompanyAdmin
    ? 'Company roles work in every branch. Branch roles belong to one branch.'
    : `Roles of ${user.branch?.name ?? 'your branch'}. Give them to your branch's employees.`

  return (
    <Page
      section="Administration"
      title="Roles"
      count={data?.count}
      subtitle={subtitle}
      actions={
        <Can permission={PERMISSIONS.ROLES_MANAGE}>
          <Button onClick={() => setForm(null)}>New role</Button>
        </Can>
      }
    >
      <PageCard>
        {isCompanyAdmin && (
          <div className="tabs" role="tablist" aria-label="Role type">
            {TABS.map((item) => (
              <button
                key={item.value}
                type="button"
                role="tab"
                aria-selected={tab === item.value}
                className={tab === item.value ? 'tabs__tab tabs__tab--active' : 'tabs__tab'}
                onClick={() => changeTab(item.value)}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}

        <div className="toolbar">
          <Input
            className="toolbar__search"
            aria-label="Search roles"
            type="search"
            placeholder="Search by name"
            value={search}
            onChange={onFilter(setSearch)}
          />
          {activeTab === 'company' && (
            <Select
              aria-label="Filter by position"
              placeholder="Any position"
              options={ROLE_POSITION_OPTIONS}
              value={positionFilter}
              onChange={onFilter(setPositionFilter)}
            />
          )}
          {activeTab === 'branch' && isCompanyAdmin && (
            <Select
              aria-label="Filter by branch"
              placeholder="All branches"
              options={branchOptions}
              value={branchFilter}
              onChange={onFilter(setBranchFilter)}
            />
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
              caption={activeTab === 'company' ? 'Company roles' : 'Branch roles'}
              columns={columns}
              rows={data?.results}
              loading={isPending}
              busy={isFetching && !isPending}
              emptyMessage={
                activeTab === 'company' ? 'No company roles found.' : 'No branch roles yet.'
              }
            />
            <Pagination
              page={page}
              pageSize={PAGE_SIZE}
              count={data?.count ?? 0}
              onPageChange={setPage}
              noun="roles"
            />
          </>
        )}
      </PageCard>

      {form !== undefined && (
        <RoleFormModal
          role={form?.role ?? null}
          readOnly={form?.readOnly ?? false}
          defaultScope={activeTab}
          onClose={() => setForm(undefined)}
        />
      )}

      <ConfirmDialog
        open={Boolean(confirmRole)}
        title="Delete role"
        message={
          confirmRole?.user_count
            ? `"${confirmRole?.name}" is given to ${plural(confirmRole.user_count, 'user')}. Take it away from them before deleting.`
            : `"${confirmRole?.name}" will be deleted. This is written to the audit log.`
        }
        confirmLabel="Delete"
        danger
        loading={deleteRole.isPending}
        onConfirm={handleDelete}
        onCancel={() => setConfirmRole(null)}
      />
    </Page>
  )
}
