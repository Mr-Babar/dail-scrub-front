import { useId, useState } from 'react'
import Button from '../../components/Button/Button'
import Input from '../../components/Input/Input'
import Modal from '../../components/Modal/Modal'
import { useToast } from '../../hooks/useToast'
import { useCreateBranch, useUpdateBranch } from '../../queries/useBranches'
import { getFieldErrors, getFormError } from '../../utils/errors'

// Mounted only while open. `branch` = null -> create, otherwise edit.
export default function BranchFormModal({ branch, onClose }) {
  const isEdit = Boolean(branch)
  const formId = useId()
  const toast = useToast()
  const createBranch = useCreateBranch()
  const updateBranch = useUpdateBranch()

  const [values, setValues] = useState(() => ({
    name: branch?.name ?? '',
    address: branch?.address ?? '',
    phone: branch?.phone ?? '',
    is_active: branch?.is_active ?? true,
  }))
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const submitting = createBranch.isPending || updateBranch.isPending

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setValues((previous) => ({ ...previous, [name]: type === 'checkbox' ? checked : value }))
    setErrors((previous) => ({ ...previous, [name]: undefined }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError('')
    if (!values.name.trim()) {
      setErrors({ name: 'Branch name is required.' })
      return
    }
    setErrors({})

    const base = {
      name: values.name.trim(),
      address: values.address.trim(),
      phone: values.phone.trim(),
    }
    try {
      if (isEdit) {
        await updateBranch.mutateAsync({ id: branch.id, data: { ...base, is_active: values.is_active } })
        toast.success('Branch updated.')
      } else {
        await createBranch.mutateAsync(base)
        toast.success('Branch created.')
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
      title={isEdit ? 'Edit branch' : 'Add branch'}
      onClose={submitting ? undefined : onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form={formId} loading={submitting}>
            {isEdit ? 'Save changes' : 'Create branch'}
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
          label="Branch name"
          name="name"
          value={values.name}
          onChange={handleChange}
          error={errors.name}
          maxLength={120}
          required
          data-autofocus
        />
        <Input
          label="Address"
          name="address"
          value={values.address}
          onChange={handleChange}
          error={errors.address}
        />
        <Input
          label="Phone"
          name="phone"
          type="tel"
          value={values.phone}
          onChange={handleChange}
          error={errors.phone}
        />
        {isEdit && (
          <label className="checkbox">
            <input
              type="checkbox"
              name="is_active"
              checked={values.is_active}
              onChange={handleChange}
            />
            <span>
              Branch is active
              <small>Users of an inactive branch cannot sign in.</small>
            </span>
          </label>
        )}
      </form>
    </Modal>
  )
}
