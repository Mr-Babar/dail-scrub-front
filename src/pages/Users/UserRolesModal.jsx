import { useMemo, useState } from 'react'
import { PositionBadge } from '../../components/Badge/Badge'
import Button from '../../components/Button/Button'
import Loader from '../../components/Loader/Loader'
import Modal from '../../components/Modal/Modal'
import { usePermissions } from '../../hooks/usePermission'
import { usePosition } from '../../hooks/usePosition'
import { useToast } from '../../hooks/useToast'
import { usePermissionCatalog, useRoles, useSetUserRoles, useUserRoles } from '../../queries/useRbac'
import { getErrorMessage, getFormError, normalizeError } from '../../utils/errors'
import { groupByCategory, permissionNames } from '../../utils/permissions'

const MAX_ROLES = 100 // backend page size limit

const sameSet = (a, b) => a.size === b.size && [...a].every((id) => b.has(id))

// Mounted only while open. Checkbox per role that fits this user; Save sends the full list.
export default function UserRolesModal({ user, onClose }) {
  const toast = useToast()
  const myPermissions = usePermissions()
  // A Branch Head never sees company roles; the ones a user already holds are shown
  // read-only and the server keeps them untouched.
  const { isCompanyAdmin } = usePosition()
  const catalogQuery = usePermissionCatalog()
  const userRolesQuery = useUserRoles(user.id)
  // Only roles that fit this user (same position, company role or the user's branch).
  const rolesQuery = useRoles({ assignable_to: user.id, page_size: MAX_ROLES })
  const setUserRoles = useSetUserRoles()

  const [draft, setDraft] = useState(null) // null = untouched (server values)
  const [formError, setFormError] = useState('')

  const catalog = catalogQuery.data
  const catalogByCode = useMemo(
    () => new Map((catalog ?? []).map((permission) => [permission.code, permission])),
    [catalog],
  )

  const data = userRolesQuery.data
  const saved = useMemo(() => new Set((data?.roles ?? []).map((role) => role.id)), [data])
  const changeable = useMemo(() => new Set(data?.can_change ?? []), [data])
  const selected = draft ?? saved
  const dirty = draft !== null && !sameSet(draft, saved)

  // Every role we know about: the fitting ones + the ones the user already has.
  const allRoles = useMemo(() => {
    const byId = new Map()
    for (const role of rolesQuery.data?.results ?? []) byId.set(role.id, role)
    for (const role of data?.roles ?? []) if (!byId.has(role.id)) byId.set(role.id, role)
    return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name))
  }, [rolesQuery.data, data])

  const sections = useMemo(
    () =>
      [
        {
          key: 'company',
          title: isCompanyAdmin ? 'Company roles' : 'Given by the Company Admin',
          roles: allRoles.filter((r) => r.scope === 'company'),
        },
        {
          key: 'branch',
          title: user.branch ? `${user.branch.name} roles` : 'Branch roles',
          roles: allRoles.filter((r) => r.scope === 'branch'),
        },
      ].filter((section) => section.roles.length > 0),
    [allRoles, user.branch, isCompanyAdmin],
  )

  // Live preview: permissions the user will have with the ticked roles.
  const preview = useMemo(() => {
    const codes = new Set()
    for (const role of allRoles) {
      if (selected.has(role.id)) role.permissions.forEach((code) => codes.add(code))
    }
    return groupByCategory((catalog ?? []).filter((permission) => codes.has(permission.code)))
  }, [allRoles, selected, catalog])

  // Why a role cannot be ticked / unticked by me (empty string = it can).
  const lockReason = (role) => {
    if (changeable.has(role.id)) return ''
    if (!isCompanyAdmin && role.scope === 'company') {
      return 'Only the Company Admin can change this role.'
    }
    const missing = role.permissions.filter((code) => !myPermissions.has(code))
    if (missing.length > 0) {
      return `Contains ${permissionNames(missing, catalogByCode)}, which you don’t have.`
    }
    return 'You can’t change this role for this user.'
  }

  const toggle = (id) => {
    setFormError('')
    setDraft((previous) => {
      const next = new Set(previous ?? saved)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const describeError = (error) => {
    const { code, details } = normalizeError(error)
    const missing = Array.isArray(details.missing) ? details.missing : []
    if (code === 'permission_denied' && missing.length > 0) {
      return `You can only give or take roles whose permissions you have. Missing: ${permissionNames(missing, catalogByCode)}.`
    }
    if (Array.isArray(details.roles)) return details.roles.join(' ')
    return getFormError(error) || getErrorMessage(error)
  }

  const handleSave = async () => {
    if (!dirty) {
      onClose()
      return
    }
    setFormError('')
    try {
      await setUserRoles.mutateAsync({ userId: user.id, roles: [...selected] })
      toast.success(`Roles updated for ${user.name}. They apply on the next action.`)
      onClose()
    } catch (error) {
      setFormError(describeError(error))
    }
  }

  const loading = catalogQuery.isPending || userRolesQuery.isPending || rolesQuery.isPending
  const loadError = catalogQuery.error || userRolesQuery.error || rolesQuery.error
  const saving = setUserRoles.isPending
  const tooMany = (rolesQuery.data?.count ?? 0) > MAX_ROLES

  return (
    <Modal
      open
      size="lg"
      title={`Roles — ${user.name}`}
      onClose={saving ? undefined : onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSave} loading={saving} disabled={loading || Boolean(loadError)}>
            Save
          </Button>
        </>
      }
    >
      {loading ? (
        <Loader />
      ) : loadError ? (
        <div className="alert alert--error" role="alert">
          {getErrorMessage(loadError)}
        </div>
      ) : (
        <div className="form">
          {formError && (
            <div className="alert alert--error" role="alert">
              {formError}
            </div>
          )}

          <p className="text-muted">
            <PositionBadge position={user.position} />{' '}
            {user.branch ? `in ${user.branch.name}. ` : ''}
            Only roles made for this position are listed. Changes apply on {user.name}&apos;s next
            action.
          </p>
          {tooMany && (
            <p className="text-muted text-small">Showing the first {MAX_ROLES} roles.</p>
          )}

          {sections.length === 0 ? (
            <p className="text-muted">No roles exist for this position yet. Create one on the Roles page.</p>
          ) : (
            sections.map((section) => (
              <section key={section.key} aria-label={section.title}>
                <h3 className="section-title">{section.title}</h3>
                <ul className="check-list">
                  {section.roles.map((role) => {
                    const reason = lockReason(role)
                    const hintId = `role-hint-${role.id}`
                    return (
                      <li key={role.id}>
                        <label className={reason ? 'check-card check-card--locked' : 'check-card'}>
                          <input
                            type="checkbox"
                            checked={selected.has(role.id)}
                            disabled={Boolean(reason) || saving}
                            aria-describedby={hintId}
                            onChange={() => toggle(role.id)}
                          />
                          <span>
                            <span className="check-card__name">
                              {role.name}
                              <span className="text-muted text-small">
                                {' '}
                                · {role.permissions.length} permission
                                {role.permissions.length === 1 ? '' : 's'}
                              </span>
                            </span>
                            <small id={hintId} className={reason ? 'check-card__reason' : undefined}>
                              {reason ||
                                role.description ||
                                permissionNames(role.permissions, catalogByCode) ||
                                'No permissions'}
                            </small>
                          </span>
                        </label>
                      </li>
                    )
                  })}
                </ul>
              </section>
            ))
          )}

          <section className="preview" aria-live="polite">
            <h3 className="section-title">What {user.name} will be able to do</h3>
            {preview.length === 0 ? (
              <p className="text-muted">Nothing. With no roles, the user can only sign in.</p>
            ) : (
              <div className="capabilities">
                {preview.map((group) => (
                  <div key={group.category} className="capabilities__group">
                    <h4 className="capabilities__title">{group.label}</h4>
                    <ul className="capabilities__list">
                      {group.permissions.map((permission) => (
                        <li key={permission.code}>{permission.name}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </Modal>
  )
}
