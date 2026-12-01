import { useId, useMemo, useState } from 'react'
import { useSelector } from 'react-redux'
import Button from '../../components/Button/Button'
import Input from '../../components/Input/Input'
import Modal from '../../components/Modal/Modal'
import Select from '../../components/Select/Select'
import { selectSelectedBranchId } from '../../features/ui/uiSlice'
import { useRole } from '../../hooks/useRole'
import { useToast } from '../../hooks/useToast'
import { useBranchOptions } from '../../queries/useBranches'
import { useCreateUser, useUpdateUser } from '../../queries/useUsers'
import { getFieldErrors, getFormError } from '../../utils/errors'
import { ROLES, getManageableRoleOptions } from '../../utils/roles'

const MIN_PASSWORD = 12

// Mounted only while open, so its state is fresh every time it opens.
// `user` = null -> create mode, otherwise edit mode.
export default function UserFormModal({ user, onClose }) {
  const isEdit = Boolean(user)
  const formId = useId()
  const toast = useToast()
  const { role: actorRole, isCompanyAdmin } = useRole()
  const selectedBranchId = useSelector(selectSelectedBranchId)
  const { data: branches = [] } = useBranchOptions({ enabled: isCompanyAdmin })
  const createUser = useCreateUser()
  const updateUser = useUpdateUser()

  const roleOptions = useMemo(() => getManageableRoleOptions(actorRole), [actorRole])
  const branchOptions = useMemo(
    () => branches.filter((b) => b.is_active).map((b) => ({ value: b.id, label: b.name })),
    [branches],
  )

  const [values, setValues] = useState(() => ({
    name: user?.name ?? '',
    email: user?.email ?? '',
    role: user?.role ?? (roleOptions[0]?.value ?? ROLES.EMPLOYEE),
    branch: user?.branch?.id ?? selectedBranchId ?? '',
    password: '',
  }))
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')

  const submitting = createUser.isPending || updateUser.isPending
  // Branch Head: can only rename people, role is always "employee", branch is automatic.
  const canEditRoleAndBranch = isCompanyAdmin
  const showBranchField = isCompanyAdmin

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((previous) => ({ ...previous, [name]: value }))
    setErrors((previous) => ({ ...previous, [name]: undefined }))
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
        if (canEditRoleAndBranch) {
          if (values.role !== user.role) data.role = values.role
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
          role: values.role,
          password: values.password,
        }
        // Branch Head: the server forces his own branch, so we do not send one.
        if (showBranchField) payload.branch = values.branch
        await createUser.mutateAsync(payload)
        toast.success('User created.')
      }
      onClose()
    } catch (error) {
      setErrors(getFieldErrors(error))
      setFormError(getFormError(error))
    }
  }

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
          label="Role"
          name="role"
          options={roleOptions}
          value={values.role}
          onChange={handleChange}
          error={errors.role}
          disabled={!canEditRoleAndBranch && isEdit}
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
      </form>
    </Modal>
  )
}
