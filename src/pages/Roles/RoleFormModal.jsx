import { useId, useMemo, useState } from 'react'
import { PositionBadge } from '../../components/Badge/Badge'
import Button from '../../components/Button/Button'
import Input from '../../components/Input/Input'
import Loader from '../../components/Loader/Loader'
import Modal from '../../components/Modal/Modal'
import Select from '../../components/Select/Select'
import { useAuth } from '../../hooks/useAuth'
import { usePermissions } from '../../hooks/usePermission'
import { usePosition } from '../../hooks/usePosition'
import { useToast } from '../../hooks/useToast'
import { useBranchOptions } from '../../queries/useBranches'
import { useCreateRole, usePermissionCatalog, useUpdateRole } from '../../queries/useRbac'
import { getErrorMessage, getFieldErrors, getFormError, normalizeError } from '../../utils/errors'
import { groupByCategory, permissionNames } from '../../utils/permissions'
import { POSITIONS, ROLE_POSITION_OPTIONS, getPositionPlural } from '../../utils/positions'

const SCOPE_OPTIONS = [
  { value: 'company', label: 'Company role (all branches)' },
  { value: 'branch', label: 'Branch role (one branch)' },
]

const sameSet = (a, b) => a.size === b.size && [...a].every((code) => b.has(code))

// Mounted only while open. `role` = null -> create, otherwise edit (or view when readOnly).
// `defaultScope` pre-selects company/branch when creating from a tab.
export default function RoleFormModal({ role, readOnly = false, defaultScope = 'company', onClose }) {
  const isEdit = Boolean(role)
  const formId = useId()
  const toast = useToast()
  const { user } = useAuth()
  const { isCompanyAdmin } = usePosition()
  const myPermissions = usePermissions()
  const catalogQuery = usePermissionCatalog()
  const { data: branches = [] } = useBranchOptions({ enabled: isCompanyAdmin && !isEdit })
  const createRole = useCreateRole()
  const updateRole = useUpdateRole()

  const [values, setValues] = useState(() => ({
    name: role?.name ?? '',
    description: role?.description ?? '',
    // Branch Head: always a branch role for Employees of his own branch.
    scope: role?.scope ?? (isCompanyAdmin ? defaultScope : 'branch'),
    branch: role?.branch?.id ?? '',
    position: role?.position ?? POSITIONS.EMPLOYEE,
  }))
  const initialPermissions = useMemo(() => new Set(role?.permissions ?? []), [role])
  const [selected, setSelected] = useState(initialPermissions)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')

  // A branch role is always for Employees.
  const position = values.scope === 'branch' ? POSITIONS.EMPLOYEE : values.position
  const submitting = createRole.isPending || updateRole.isPending
  const disabled = readOnly || submitting

  const catalog = catalogQuery.data
  const catalogByCode = useMemo(
    () => new Map((catalog ?? []).map((permission) => [permission.code, permission])),
    [catalog],
  )
  const branchOptions = useMemo(
    () => branches.filter((b) => b.is_active).map((b) => ({ value: b.id, label: b.name })),
    [branches],
  )

  // Why a permission cannot be ticked (empty string = it can).
  const lockReason = (permission) => {
    if (!permission.allowed_positions?.includes(position)) {
      return permission.allowed_positions?.length
        ? `Not allowed for ${getPositionPlural(position)}`
        : 'Company Admin only'
    }
    if (!myPermissions.has(permission.code)) return "You don't have this permission"
    return ''
  }

  // Only list what can really go into THIS role: allowed for its position AND held by me.
  // Exception: a permission already inside the role stays visible (ticked + locked) so
  // the person sees it and saving never removes it by accident. View mode: the role's own.
  const groups = useMemo(() => {
    const usable = (permission) =>
      permission.allowed_positions?.includes(position) && myPermissions.has(permission.code)
    const shown = (catalog ?? []).filter((permission) =>
      readOnly
        ? initialPermissions.has(permission.code)
        : usable(permission) || initialPermissions.has(permission.code),
    )
    return groupByCategory(shown)
  }, [catalog, position, myPermissions, initialPermissions, readOnly])

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((previous) => ({ ...previous, [name]: value }))
    setErrors((previous) => ({ ...previous, [name]: undefined }))
    // A new position can make ticked permissions invalid: drop them.
    if (name === 'position' || name === 'scope') {
      const nextPosition =
        (name === 'scope' ? value : values.scope) === 'branch'
          ? POSITIONS.EMPLOYEE
          : name === 'position'
            ? value
            : values.position
      setSelected((previous) => {
        const next = new Set()
        for (const code of previous) {
          if (catalogByCode.get(code)?.allowed_positions?.includes(nextPosition)) next.add(code)
        }
        return next
      })
    }
  }

  const toggle = (code) => {
    setErrors((previous) => ({ ...previous, permissions: undefined }))
    setSelected((previous) => {
      const next = new Set(previous)
      if (next.has(code)) next.delete(code)
      else next.add(code)
      return next
    })
  }

  const validate = () => {
    const next = {}
    if (!values.name.trim()) next.name = 'Name is required.'
    if (!isEdit && isCompanyAdmin && values.scope === 'branch' && !values.branch) {
      next.branch = 'Select a branch.'
    }
    return next
  }

  const describeError = (error) => {
    const { code, details } = normalizeError(error)
    const missing = Array.isArray(details.missing) ? details.missing : []
    if (code === 'permission_denied' && missing.length > 0) {
      return `You can only use permissions you have yourself. Missing: ${permissionNames(missing, catalogByCode)}.`
    }
    return getFormError(error)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (readOnly) return
    const clientErrors = validate()
    setErrors(clientErrors)
    setFormError('')
    if (Object.keys(clientErrors).length > 0) return

    const permissions = [...selected].sort()
    try {
      if (isEdit) {
        const data = {}
        if (values.name.trim() !== role.name) data.name = values.name.trim()
        if (values.description.trim() !== (role.description ?? '')) {
          data.description = values.description.trim()
        }
        if (!sameSet(selected, initialPermissions)) data.permissions = permissions
        if (Object.keys(data).length === 0) {
          onClose()
          return
        }
        await updateRole.mutateAsync({ id: role.id, data })
        toast.success(`Role "${values.name.trim()}" saved. It applies on everyone's next action.`)
      } else {
        const payload = {
          name: values.name.trim(),
          description: values.description.trim(),
          position,
          permissions,
        }
        // Branch Head: the server forces his own branch, so we do not send one.
        if (isCompanyAdmin) payload.branch = values.scope === 'branch' ? values.branch : null
        await createRole.mutateAsync(payload)
        toast.success(`Role "${payload.name}" created.`)
      }
      onClose()
    } catch (error) {
      setErrors(getFieldErrors(error))
      setFormError(describeError(error))
    }
  }

  const title = readOnly ? `Role — ${role.name}` : isEdit ? 'Edit role' : 'New role'

  return (
    <Modal
      open
      size="lg"
      title={title}
      onClose={submitting ? undefined : onClose}
      footer={
        readOnly ? (
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        ) : (
          <>
            <Button variant="secondary" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button
              type="submit"
              form={formId}
              loading={submitting}
              disabled={catalogQuery.isPending || Boolean(catalogQuery.error)}
            >
              {isEdit ? 'Save role' : 'Create role'}
            </Button>
          </>
        )
      }
    >
      <form id={formId} className="form" onSubmit={handleSubmit} noValidate>
        {formError && (
          <div className="alert alert--error" role="alert">
            {formError}
          </div>
        )}

        <Input
          label="Role name"
          name="name"
          value={values.name}
          onChange={handleChange}
          error={errors.name}
          maxLength={80}
          disabled={disabled}
          required
          data-autofocus
        />
        <Input
          label="Description"
          name="description"
          value={values.description}
          onChange={handleChange}
          error={errors.description}
          maxLength={255}
          disabled={disabled}
          hint="Optional. What is this role for?"
        />

        {isEdit ? (
          <div className="role-meta">
            <span>
              For <PositionBadge position={role.position} />
            </span>
            <span className="text-muted">
              {role.scope === 'company' ? 'Company role (all branches)' : `Branch role · ${role.branch?.name}`}
            </span>
            {!readOnly && (
              <span className="text-muted text-small">Position and branch cannot change.</span>
            )}
          </div>
        ) : isCompanyAdmin ? (
          <>
            <Select
              label="Type"
              name="scope"
              options={SCOPE_OPTIONS}
              value={values.scope}
              onChange={handleChange}
              disabled={disabled}
            />
            {values.scope === 'branch' ? (
              <Select
                label="Branch"
                name="branch"
                placeholder="Select a branch"
                options={branchOptions}
                value={values.branch}
                onChange={handleChange}
                error={errors.branch}
                disabled={disabled}
                hint="Branch roles are for Employees of that branch only."
                required
              />
            ) : (
              <Select
                label="For position"
                name="position"
                options={ROLE_POSITION_OPTIONS}
                value={values.position}
                onChange={handleChange}
                error={errors.position}
                disabled={disabled}
                hint="The role can only be given to people in this position."
              />
            )}
          </>
        ) : (
          <p className="role-meta text-muted">
            Branch role for Employees of {user.branch?.name ?? 'your branch'}.
          </p>
        )}

        <fieldset className="perm-groups" disabled={disabled}>
          <legend className="field__label">Permissions</legend>
          {errors.permissions && (
            <p className="field__error" role="alert">
              {errors.permissions}
            </p>
          )}
          {catalogQuery.isPending ? (
            <Loader />
          ) : catalogQuery.error ? (
            <div className="alert alert--error" role="alert">
              {getErrorMessage(catalogQuery.error)}
            </div>
          ) : groups.length === 0 ? (
            <p className="field__hint">
              {readOnly
                ? 'This role has no permissions.'
                : `You have no permissions that can be given to ${getPositionPlural(position)}.`}
            </p>
          ) : (
            groups.map((group) => (
              <div key={group.category} className="perm-group">
                <h3 className="perm-group__title">{group.label}</h3>
                <ul className="perm-group__list">
                  {group.permissions.map((permission) => {
                    const reason = lockReason(permission)
                    const checked = selected.has(permission.code)
                    // A locked permission that is already in the role stays (can't be removed by you).
                    const locked = Boolean(reason)
                    const hintId = `perm-${permission.code}`
                    return (
                      <li key={permission.code}>
                        <label className={locked ? 'check-row check-row--locked' : 'check-row'}>
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={locked || disabled}
                            aria-describedby={hintId}
                            onChange={() => toggle(permission.code)}
                          />
                          <span>
                            <span className="check-row__name">{permission.name}</span>
                            <small id={hintId} className={locked ? 'check-row__reason' : undefined}>
                              {locked && !readOnly ? reason : permission.description}
                            </small>
                          </span>
                        </label>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))
          )}
        </fieldset>
      </form>
    </Modal>
  )
}
