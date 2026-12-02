import axios from 'axios'
import { store } from '../store'
import {
  selectAccessToken,
  sessionCleared,
  sessionEstablished,
  userUpdated,
} from '../features/auth/authSlice'
import { toastAdded } from '../features/ui/uiSlice'
import { queryClient } from '../queries/queryClient'

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8001/api/v1'

// Required by the backend on the endpoints that use the refresh cookie
// (CSRF defence: a custom header forces a CORS pre-flight for cross-site calls).
export const XHR_HEADERS = Object.freeze({ 'X-Requested-With': 'XMLHttpRequest' })

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true, // sends / receives the httpOnly refresh cookie
  timeout: 30000,
  headers: { Accept: 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = selectAccessToken(store.getState())
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// ---- Single-flight refresh -------------------------------------------------
// Refresh tokens are rotated and blacklisted by the backend, so two parallel
// refresh calls would make the second one fail. Everybody shares ONE promise.
let refreshPromise = null

// Tabs share ONE refresh cookie. If two tabs refresh at the same moment, both send
// the same token and the second looks like token theft to the server. The browser's
// Web Locks API makes tabs take turns: the second tab waits, then sends the NEW
// cookie. (The server also has a short grace window as a safety net.)
const REFRESH_LOCK = 'dail-scrub-auth-refresh'
const acrossTabs = (task) =>
  typeof navigator !== 'undefined' && navigator.locks?.request
    ? navigator.locks.request(REFRESH_LOCK, task)
    : task()

export function refreshSession() {
  if (!refreshPromise) {
    refreshPromise = acrossTabs(() =>
      api.post('/auth/refresh/', null, { headers: XHR_HEADERS, skipAuthRefresh: true }),
    )
      .then((response) => response.data) // {access, user}
      .finally(() => {
        refreshPromise = null
      })
  }
  return refreshPromise
}

// ---- Permission re-sync -----------------------------------------------------
// Permissions can change while someone is logged in (an admin removes a
// feature, edits a role). When the server answers 403 permission_denied, the
// menus/buttons are out of date: reload /auth/me/ once so the UI catches up
// without a logout. Single-flight + short cool-down = never a request storm.
const RESYNC_COOLDOWN_MS = 5000
let resyncPromise = null
let lastResyncAt = 0

export function resyncCurrentUser() {
  if (resyncPromise) return resyncPromise
  if (Date.now() - lastResyncAt < RESYNC_COOLDOWN_MS) return Promise.resolve()
  resyncPromise = api
    .get('/auth/me/', { skipPermissionResync: true })
    .then(({ data }) => {
      if (store.getState().auth.status === 'authenticated') store.dispatch(userUpdated(data))
    })
    .catch(() => {}) // a failed re-sync must never break the original request's error
    .finally(() => {
      lastResyncAt = Date.now()
      resyncPromise = null
    })
  return resyncPromise
}

const isPermissionDenied = (error) =>
  error.response?.status === 403 && error.response?.data?.error?.code === 'permission_denied'

function endSession(message) {
  store.dispatch(sessionCleared())
  queryClient.clear()
  if (message) store.dispatch(toastAdded('info', message))
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config
    const status = error.response?.status

    if (isPermissionDenied(error) && !original?.skipPermissionResync) {
      resyncCurrentUser() // fire and forget; the caller still gets the 403
      return Promise.reject(error)
    }

    // Never refresh for login/refresh themselves, never loop, and only when we
    // actually had a session (an access token) that has now expired.
    const canRefresh =
      status === 401 &&
      original &&
      !original.skipAuthRefresh &&
      !original._retry &&
      Boolean(selectAccessToken(store.getState()))

    if (!canRefresh) return Promise.reject(error)

    original._retry = true
    try {
      const data = await refreshSession()
      store.dispatch(sessionEstablished(data))
      original.headers.Authorization = `Bearer ${data.access}`
      return api(original)
    } catch (refreshError) {
      if (store.getState().auth.status === 'authenticated') {
        endSession('Your session has expired. Please sign in again.')
      }
      return Promise.reject(refreshError)
    }
  },
)
