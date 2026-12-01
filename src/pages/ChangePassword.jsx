import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import Button from '../components/Button/Button'
import Input from '../components/Input/Input'
import Page from '../components/Page/Page'
import { changePassword } from '../features/auth/authThunks'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../hooks/useToast'
import { getFieldErrors, getFormError } from '../utils/errors'

const MIN_LENGTH = 12
const EMPTY = { current_password: '', new_password: '', confirm_password: '' }

export default function ChangePassword() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const toast = useToast()
  const { user } = useAuth()
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((previous) => ({ ...previous, [name]: value }))
    setErrors((previous) => ({ ...previous, [name]: undefined }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!values.current_password) nextErrors.current_password = 'Enter your current password.'
    if (values.new_password.length < MIN_LENGTH) {
      nextErrors.new_password = `Use at least ${MIN_LENGTH} characters.`
    }
    if (values.new_password !== values.confirm_password) {
      nextErrors.confirm_password = 'Passwords do not match.'
    }
    setErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      await dispatch(
        changePassword({
          current_password: values.current_password,
          new_password: values.new_password,
        }),
      )
      toast.success('Password changed. Other devices have been signed out.')
      navigate('/', { replace: true })
    } catch (error) {
      setErrors(getFieldErrors(error))
      setFormError(getFormError(error))
      setSubmitting(false)
    }
  }

  return (
    <Page title="Change password">
      <div className="panel panel--narrow">
        {user?.must_change_password && (
          <div className="alert alert--info" role="status">
            For your security you must choose a new password before continuing.
          </div>
        )}
        <form className="form" onSubmit={handleSubmit} noValidate>
          {formError && (
            <div className="alert alert--error" role="alert">
              {formError}
            </div>
          )}
          <Input
            label="Current password"
            name="current_password"
            type="password"
            autoComplete="current-password"
            value={values.current_password}
            onChange={handleChange}
            error={errors.current_password}
            required
          />
          <Input
            label="New password"
            name="new_password"
            type="password"
            autoComplete="new-password"
            value={values.new_password}
            onChange={handleChange}
            error={errors.new_password}
            hint={`At least ${MIN_LENGTH} characters. Avoid common or easy-to-guess passwords.`}
            required
          />
          <Input
            label="Confirm new password"
            name="confirm_password"
            type="password"
            autoComplete="new-password"
            value={values.confirm_password}
            onChange={handleChange}
            error={errors.confirm_password}
            required
          />
          <Button type="submit" loading={submitting}>
            Update password
          </Button>
        </form>
      </div>
    </Page>
  )
}
