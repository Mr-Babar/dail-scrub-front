import { useEffect, useState } from 'react'
import { useRouteError } from 'react-router-dom'
import Button from '../components/Button/Button'
import { canAutoReload, isStaleBuildError, reloadOnceForStaleBuild } from '../utils/staleBuild'

// Shown by the router instead of React Router's raw developer screen.
// Stale app files (after a deploy) are fixed with one automatic reload.
export default function RouteError() {
  const error = useRouteError()
  const stale = isStaleBuildError(error)
  // Decided once on first render; the effect below only performs the reload.
  const [reloading] = useState(() => stale && canAutoReload())

  useEffect(() => {
    if (reloading) reloadOnceForStaleBuild()
  }, [reloading])

  const title = stale ? 'A new version of the app is available' : 'Something went wrong'
  const text = stale
    ? reloading
      ? 'Loading the latest version…'
      : 'Please reload the page to load the latest version.'
    : 'An unexpected error happened on this page. Reloading usually fixes it. If it keeps happening, please contact your administrator.'

  return (
    <main className="auth-layout">
      <div className="auth-card" role="alert">
        <div className="auth-card__brand">
          <span className="sidebar__logo" aria-hidden="true">
            DS
          </span>
          <h1 className="auth-card__title">Dail Scrub</h1>
        </div>
        <h2 className="auth-card__heading">{title}</h2>
        <p className="auth-card__sub">{text}</p>
        {import.meta.env.DEV && !stale && error?.message && (
          // Developers only: the real message (never shown in production builds).
          <pre className="route-error__details">{String(error.message)}</pre>
        )}
        <div className="route-error__actions">
          <Button onClick={() => window.location.reload()} disabled={reloading}>
            Reload page
          </Button>
          <Button variant="secondary" onClick={() => window.location.assign('/')}>
            Back to dashboard
          </Button>
        </div>
      </div>
    </main>
  )
}
