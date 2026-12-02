import { useMemo } from 'react'
import { PositionBadge, RoleChips } from '../components/Badge/Badge'
import Page from '../components/Page/Page'
import { useAuth } from '../hooks/useAuth'
import { usePermissions } from '../hooks/usePermission'
import { usePermissionCatalog } from '../queries/useRbac'
import { formatDateTime } from '../utils/formatDate'
import { groupByCategory } from '../utils/permissions'

// "What you can do": the user's effective permissions, grouped and named.
function CapabilityList() {
  const permissions = usePermissions()
  const { data: catalog, isPending, isError } = usePermissionCatalog()

  const groups = useMemo(
    () => groupByCategory((catalog ?? []).filter((item) => permissions.has(item.code))),
    [catalog, permissions],
  )

  if (isPending) return <p className="text-muted">Loading…</p>
  if (isError) return <p className="text-muted">Could not load the permission list.</p>
  if (groups.length === 0) {
    return <p className="text-muted">You have no permissions yet. Ask your Branch Head or Company Admin for a role.</p>
  }

  return (
    <div className="capabilities">
      {groups.map((group) => (
        <div key={group.category} className="capabilities__group">
          <h3 className="capabilities__title">{group.label}</h3>
          <ul className="capabilities__list">
            {group.permissions.map((permission) => (
              <li key={permission.code} title={permission.description}>
                {permission.name}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const permissionCount = user.permissions?.length ?? 0
  const roles = user.roles ?? []

  return (
    <Page title={`Welcome, ${user.name}`} subtitle="Here is a quick summary of your account.">
      <div className="card-grid">
        <article className="card">
          <h2 className="card__label">Position</h2>
          <p className="card__value">
            <PositionBadge position={user.position} />
          </p>
        </article>
        <article className="card">
          <h2 className="card__label">Branch</h2>
          <p className="card__value">{user.branch?.name ?? 'All branches'}</p>
        </article>
        <article className="card">
          <h2 className="card__label">Roles</h2>
          <p className="card__value card__value--text">
            <RoleChips roles={roles} max={2} />
          </p>
        </article>
        <article className="card">
          <h2 className="card__label">Permissions</h2>
          <p className="card__value">{permissionCount}</p>
        </article>
        <article className="card">
          <h2 className="card__label">Last login</h2>
          <p className="card__value card__value--text">{formatDateTime(user.last_login)}</p>
        </article>
      </div>

      <section className="panel dashboard__section">
        <h2 className="section-title">What you can do</h2>
        {roles.length > 0 && (
          <p className="text-muted capabilities__source">
            From your role{roles.length === 1 ? '' : 's'}: {roles.map((role) => role.name).join(', ')}
          </p>
        )}
        <CapabilityList />
      </section>
    </Page>
  )
}
