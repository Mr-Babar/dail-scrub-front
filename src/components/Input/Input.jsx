import { useId, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

// A `type="password"` field gets a show/hide toggle (as on the Mail Platform),
// built in here so every password box behaves the same. `revealable={false}`
// turns it off.
export default function Input({
  label,
  error,
  hint,
  id,
  className = '',
  ref,
  type = 'text',
  revealable = true,
  ...rest
}) {
  const autoId = useId()
  const inputId = id ?? autoId
  const messageId = `${inputId}-msg`
  const hasMessage = Boolean(error || hint)
  const [revealed, setRevealed] = useState(false)

  const showToggle = type === 'password' && revealable
  // Starts hidden on every mount: password managers key off type="password".
  const effectiveType = showToggle && revealed ? 'text' : type

  const input = (
    <input
      ref={ref}
      id={inputId}
      type={effectiveType}
      className={showToggle ? 'field__control field__control--with-toggle' : 'field__control'}
      aria-invalid={error ? true : undefined}
      aria-describedby={hasMessage ? messageId : undefined}
      {...rest}
    />
  )

  return (
    <div className={`field ${error ? 'field--error' : ''} ${className}`.trim()}>
      {label && (
        <label className="field__label" htmlFor={inputId}>
          {label}
          {rest.required && (
            <span className="field__required" aria-hidden="true">
              {' '}
              *
            </span>
          )}
        </label>
      )}
      {showToggle ? (
        <div className="field__wrap">
          {input}
          {/* type="button": Enter in the field must submit the form, not toggle. */}
          <button
            type="button"
            className="field__toggle"
            onClick={() => setRevealed((value) => !value)}
            aria-label={revealed ? 'Hide password' : 'Show password'}
            aria-pressed={revealed}
            title={revealed ? 'Hide password' : 'Show password'}
          >
            {revealed ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
          </button>
        </div>
      ) : (
        input
      )}
      {hasMessage && (
        <p
          id={messageId}
          className={error ? 'field__error' : 'field__hint'}
          role={error ? 'alert' : undefined}
        >
          {error || hint}
        </p>
      )}
    </div>
  )
}
