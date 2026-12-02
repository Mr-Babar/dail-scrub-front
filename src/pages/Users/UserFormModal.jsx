import { useId, useMemo, useState } from 'react'
import { useSelector } from 'react-redux'
import Button from '../../components/Button/Button'
import Input from '../../components/Input/Input'
import Modal from '../../components/Modal/Modal'
import Select from '../../components/Select/Select'
import { selectSelectedBranchId } from '../../features/ui/uiSlice'
import { usePermission } from '../../hooks/usePermission'
import { usePosition } from '../../hooks/usePosition'
import { useToast } from '../../hooks/useToast'
import { useBranchOptions } from '../../queries/useBranches'
import { useRoles } from '../../queries/useRbac'
import { useCreateUser, useUpdateUser } from '../../queries/useUsers'
import { getFieldErrors, getFormError } from '../../utils/errors'
import { PERMISSIONS } from '../../utils/permissions'
import { POSITIONS, getAssignablePositionOptions } from '../../utils/positions'

const MIN_PASSWORD = 12
const MAX_ROLES = 100 // backend page size limit

// Mounted only while open, so its state is fresh every time it opens.
// `user` = null -> create mode, otherwise edit mode.
export default function UserFormModal({ user, onClose }) {
  const isEdit = Boolean(user)
  const formId = useId()
  const toast = useToast()
  const { position: actorPosition, branchId: actorBranchId, isCompanyAdmin } = usePosition()
  const canAssignRoles = usePermission(PERMISSIONS.ROLES_ASSIGN)
  const selectedBranchId = useSelector(selectSelectedBranchId)
  const { data: branches = [] } = useBranchOptions({ enabled: isCompanyAdmin })
  const createUser = useCreateUser()
  const updateUser = useUpdateUser()

  const positionOptions = useMemo(() => getAssignablePositionOptions(actorPosition), [actorPosition])
  const branchOptions = useMemo(
    () => branches.filter((b) => b.is_active).map((b) => ({ value: b.id, label: b.name })),
    [branches],
  )

  const [values, setValues] = useState(() => ({
    name: user?.name ?? '',
    email: user?.email ?? '',
    position: user?.position ?? (positionOptions[0]?.value ?? POSITIONS.EMPLOYEE),
    branch: user?.branch?.id ?? selectedBranchId ?? '',
    password: '',
  }))
  // Roles picked when creating. Empty = the server gives the standard role.
  const [roleIds, setRoleIds] = useState(() => new Set())
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')

  const submitting = createUser.isPending || updateUser.isPending
  // Branch Head: can only rename people, position is always "employee", branch is automatic.
  const canEditPositionAndBranch = isCompanyAdmin
  const showBranchField = isCompanyAdmin
  const showRoles = !isEdit && canAssignRoles

  // Roles that fit the new user: same position, company role or the chosen branch's role.
  const targetBranchId = isCompanyAdmin ? values.branch : actorBranchId
  const rolesQuery = useRoles(
    { position: values.position, page_size: MAX_ROLES },
    { enabled: showRoles },
  )
  const roleOptions = useMemo(
    () =>
      (rolesQuery.data?.results ?? []).filter(
        (role) =>
          role.abilities?.assign &&
          (role.scope === 'company' || (targetBranchId && role.branch?.id === targetBranchId)),
      ),
    [rolesQuery.data, targetBranchId],
  )

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((previous) => ({ ...previous, [name]: value }))
    setErrors((previous) => ({ ...previous, [name]: undefined }))
    // Another position or branch means other roles fit: start the pick again.
    if (name === 'position' || name === 'branch') setRoleIds(new Set())
  }

  const toggleRole = (id) => {
    setErrors((previous) => ({ ...previous, roles: undefined }))
    setRoleIds((previous) => {
      const next = new Set(previous)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const validate = () => {
    const next = {}
    if (!values.name.trim()) next.name = 'Name is required.'
    if (!isEdit) {
      if (!values.email.trim()) next.email = 'Email is required.'
      if (values.password.length < MIN_PASSWORD) {
        next.password = `Use at least ${MIN_PASSWORD} characters.`
      }
    }
    if (showBranchField && !values.branch) next.branch = 'Select a branch.'
    return next
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const clientErrors = validate()
    setErrors(clientErrors)
    setFormError('')
    if (Object.keys(clientErrors).length > 0) return

    try {
      if (isEdit) {
        // Send only what changed.
        const data = {}
        if (values.name.trim() !== user.name) data.name = values.name.trim()
        if (canEditPositionAndBranch) {
          if (values.position !== user.position) data.position = values.position
          if (values.branch !== (user.branch?.id ?? '')) data.branch = values.branch
        }
        if (Object.keys(data).length === 0) {
          onClose()
          return
        }
        await updateUser.mutateAsync({ id: user.id, data })
        toast.success('User updated.')
      } else {
        const payload = {
          name: values.name.trim(),
          email: values.email.trim().toLowerCase(),
          position: values.position,
          password: values.password,
        }
        // Branch Head: the server forces his own branch, so we do not send one.
        if (showBranchField) payload.branch = values.branch
        // Nothing picked = omit `roles`, the server gives the standard role.
        if (roleIds.size > 0) payload.roles = [...roleIds]
        await createUser.mutateAsync(payload)
        toast.success('User created.')
      }
      onClose()
    } catch (error) {
      setErrors(getFieldErrors(error))
      setFormError(getFormError(error))
    }
  }

  const positionChangeHint =
    isEdit && canEditPositionAndBranch
      ? 'Changing position or branch removes roles that no longer fit.'
      : undefined

  return (
    <Modal
      open
      title={isEdit ? 'Edit user' : 'Add user'}
      onClose={submitting ? undefined : onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form={formId} loading={submitting}>
            {isEdit ? 'Save changes' : 'Create user'}
          </Button>
        </>
      }
    >
      <form id={formId} className="form" onSubmit={handleSubmit} noValidate>
        {formError && (
          <div className="alert alert--error" role="alert">
            {formError}
          </div>
        )}
        <Input
          label="Full name"
          name="name"
          value={values.name}
          onChange={handleChange}
          error={errors.name}
          maxLength={150}
          required
          data-autofocus
        />
        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="off"
          value={values.email}
          onChange={handleChange}
          error={errors.email}
          disabled={isEdit}
          hint={isEdit ? 'Email cannot be changed.' : undefined}
          required
        />
        <Select
          label="Position"
          name="position"
          options={positionOptions}
          value={values.position}
          onChange={handleChange}
          error={errors.position}
          disabled={!canEditPositionAndBranch && isEdit}
          hint={positionChangeHint}
          required
        />
        {showBranchField && (
          <Select
            label="Branch"
            name="branch"
            placeholder="Select a branch"
            options={branchOptions}
            value={values.branch}
            onChange={handleChange}
            error={errors.branch}
            required
          />
        )}
        {!isEdit && (
          <Input
            label="Temporary password"
            name="password"
            type="password"
            autoComplete="new-password"
            value={values.password}
            onChange={handleChange}
            error={errors.password}
            hint={`At least ${MIN_PASSWORD} characters. The user must change it at first login.`}
            required
          />
        )}

        {showRoles && (
          <fieldset className="field role-picker">
            <legend className="field__label">Roles</legend>
            <p className="field__hint">Leave empty to give the standard role.</p>
            {errors.roles && (
              <p className="field__error" role="alert">
                {errors.roles}
              </p>
            )}
            {rolesQuery.isPending ? (
              <p className="text-muted text-small">Loading roles…</p>
            ) : rolesQuery.isError ? (
              <p className="field__error">Could not load roles. You can give roles later.</p>
            ) : isCompanyAdmin && !values.branch ? (
              <p className="text-muted text-small">Select a branch to see its roles.</p>
            ) : roleOptions.length === 0 ? (
              <p className="text-muted text-small">No roles you can give for this position.</p>
            ) : (
              <ul className="check-list check-list--compact">
                {roleOptions.map((role) => (
                  <li key={role.id}>
                    <label className="checkbox">
                      <input
                        type="checkbox"
                        checked={roleIds.has(role.id)}
                        disabled={submitting}
                        onChange={() => toggleRole(role.id)}
                      />
                      <span>
                        {role.name}
                        <small>
                          {role.scope === 'company' ? 'Company role' : `${role.branch?.name} role`} ·{' '}
                          {role.permissions.length} permission{role.permissions.length === 1 ? '' : 's'}
                        </small>
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            )}
          </fieldset>
        )}
      </form>
    </Modal>
  )
}
