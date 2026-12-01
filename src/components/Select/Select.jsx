import { useId } from 'react'

// options: [{value, label}]. `placeholder` adds an empty first option.
export default function Select({
  label,
  error,
  hint,
  id,
  options = [],
  placeholder,
  className = '',
  ...rest
}) {
  const autoId = useId()
  const selectId = id ?? autoId
  const messageId = `${selectId}-msg`
  const hasMessage = Boolean(error || hint)

  return (
    <div className={`field ${error ? 'field--error' : ''} ${className}`.trim()}>
      {label && (
        <label className="field__label" htmlFor={selectId}>
          {label}
          {rest.required && (
            <span className="field__required" aria-hidden="true">
              {' '}
              *
            </span>
          )}
        </label>
      )}
      <select
        id={selectId}
        className="field__control"
        aria-invalid={error ? true : undefined}
        aria-describedby={hasMessage ? messageId : undefined}
        {...rest}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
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
