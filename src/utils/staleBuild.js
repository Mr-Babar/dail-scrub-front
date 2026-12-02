// After a new deploy (or big changes in dev), an open tab still points at the OLD
// app files. The first lazy page it opens then fails with "Failed to fetch
// dynamically imported module". The fix is a page reload, which loads the new
// files. We reload ONCE, with a guard so a real outage can never cause a loop.

const RELOAD_KEY = 'stale-build-reload-at'
const RELOAD_GUARD_MS = 10_000

const STALE_PATTERNS = [
  'Failed to fetch dynamically imported module', // Chrome / Edge
  'error loading dynamically imported module', // Firefox
  'Importing a module script failed', // Safari
  'Unable to preload CSS', // Vite CSS preload
]

export function isStaleBuildError(error) {
  const message = String(error?.message ?? error ?? '')
  return error?.name === 'ChunkLoadError' || STALE_PATTERNS.some((p) => message.includes(p))
}

// Read-only: may we auto-reload now (no reload in the last few seconds)?
export function canAutoReload() {
  let lastReload = 0
  try {
    lastReload = Number(window.sessionStorage.getItem(RELOAD_KEY)) || 0
  } catch {
    // storage blocked (private mode etc.): still allow one reload attempt
  }
  return Date.now() - lastReload >= RELOAD_GUARD_MS
}

// Returns true when a reload was started, false when we already tried recently.
export function reloadOnceForStaleBuild() {
  if (!canAutoReload()) return false
  try {
    window.sessionStorage.setItem(RELOAD_KEY, String(Date.now()))
  } catch {
    // ignore: worst case we cannot remember the attempt
  }
  window.location.reload()
  return true
}
