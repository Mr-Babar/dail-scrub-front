import Loader from '../Loader/Loader'

export default function Button({
  variant = 'primary', // primary | secondary | danger | ghost
  size = 'md', // sm | md
  loading = false,
  disabled = false,
  type = 'button',
  className = '',
  children,
  ...rest
}) {
  return (
    <button
      type={type}
      className={`btn btn--${variant} btn--${size} ${className}`.trim()}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading && <Loader size="sm" inline label="Loading" />}
      {children}
    </button>
  )
}
