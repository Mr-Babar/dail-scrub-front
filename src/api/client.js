import axios from 'axios'
import { store } from '../store'
import {
  selectAccessToken,
  sessionCleared,
  sessionEstablished,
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

export function refreshSession() {
  if (!refreshPromise) {
    refreshPromise = api
      .post('/auth/refresh/', null, { headers: XHR_HEADERS, skipAuthRefresh: true })
      .then((response) => response.data) // {access, user}
      .finally(() => {
        refreshPromise = null
      })
  }
  return refreshPromise
}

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
