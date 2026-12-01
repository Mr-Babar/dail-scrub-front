export default function Loader({
  size = 'md',
  fullScreen = false,
  inline = false,
  label = 'Loading…',
}) {
  const spinner = <span className={`spinner spinner--${size}`} role="status" aria-label={label} />
  if (inline) return spinner
  return (
    <div className={fullScreen ? 'loader loader--full' : 'loader'}>
      {spinner}
      {fullScreen && <p className="loader__text">{label}</p>}
    </div>
  )
}
