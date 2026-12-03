// `inline` = the bare spinner (inside a button). Otherwise a centred block with
// the label under it, as on the Mail Platform; `fullScreen` fills the window.
export default function Loader({
  size = 'md',
  fullScreen = false,
  inline = false,
  label = 'Loading…',
}) {
  if (inline) {
    return <span className={`spinner spinner--${size}`} role="status" aria-label={label} />
  }
  return (
    <div className={fullScreen ? 'loader loader--full' : 'loader'} role="status" aria-live="polite">
      <span className={`spinner spinner--${size}`} aria-hidden="true" />
      <p className="loader__text">{label}</p>
    </div>
  )
}
