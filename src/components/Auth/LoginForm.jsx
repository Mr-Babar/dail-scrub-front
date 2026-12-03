import { useId, useState } from 'react'
import { useDispatch } from 'react-redux'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { login } from '../../features/auth/authThunks'
import { getFieldErrors, getFormError } from '../../utils/errors'

/**
 * A 56px sign-in field with a leading icon; password gets a show/hide toggle.
 * Local to this screen on purpose: changing the shared <Input> would restyle
 * every other form in the app.
 */
function AuthField({ label, icon: Icon, type = 'text', error, ...props }) {
  const id = useId()
  const [revealed, setRevealed] = useState(false)
  const isPassword = type === 'password'
  const errorId = `${id}-error`

  return (
    <div className={error ? 'auth-field auth-field--error' : 'auth-field'}>
      <label htmlFor={id} className="auth-field__label">
        {label}
      </label>
      <div className="auth-field__box">
        <span className="auth-field__icon" aria-hidden="true">
          <Icon strokeWidth={1.75} />
        </span>
        <input
          id={id}
          type={isPassword && revealed ? 'text' : type}
          className={isPassword ? 'auth-field__input auth-field__input--password' : 'auth-field__input'}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            className="auth-field__toggle"
            onClick={() => setRevealed((value) => !value)}
            aria-label={revealed ? 'Hide password' : 'Show password'}
            aria-pressed={revealed}
            title={revealed ? 'Hide password' : 'Show password'}
          >
            {revealed ? <EyeOff strokeWidth={2} aria-hidden="true" /> : <Eye strokeWidth={2} aria-hidden="true" />}
          </button>
        )}
      </div>
      {error && (
        <p id={errorId} className="auth-field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

export default function LoginForm() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const redirectTo = location.state?.from?.pathname ?? '/'

  const handleChange = (event) => {
    const { name, value } = event.target
    setValues((previous) => ({ ...previous, [name]: value }))
    setErrors((previous) => ({ ...previous, [name]: undefined }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!values.email.trim()) nextErrors.email = 'Email is required.'
    if (!values.password) nextErrors.password = 'Password is required.'
    setErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      await dispatch(login(values))
      navigate(redirectTo, { replace: true })
    } catch (error) {
      setErrors(getFieldErrors(error))
      setFormError(getFormError(error))
      setValues((previous) => ({ ...previous, password: '' }))
      setSubmitting(false)
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      {formError && (
        <div className="alert alert--error" role="alert">
          {formError}
        </div>
      )}
      <AuthField
        label="Email"
        name="email"
        type="email"
        icon={Mail}
        placeholder="Enter your email"
        autoComplete="username"
        value={values.email}
        onChange={handleChange}
        error={errors.email}
        required
        autoFocus
      />
      <AuthField
        label="Password"
        name="password"
        type="password"
        icon={Lock}
        placeholder="Enter your password"
        autoComplete="current-password"
        value={values.password}
        onChange={handleChange}
        error={errors.password}
        required
      />
      <button type="submit" className="auth-submit" disabled={submitting} aria-busy={submitting || undefined}>
        {submitting ? (
          <>
            <span className="spinner spinner--sm" aria-hidden="true" />
            Signing in…
          </>
        ) : (
          <>
            Sign in <ArrowRight strokeWidth={2.25} aria-hidden="true" />
          </>
        )}
      </button>
    </form>
  )
}
