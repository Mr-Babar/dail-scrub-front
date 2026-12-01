import * as authApi from '../../api/auth'
import { queryClient } from '../../queries/queryClient'
import {
  bootstrapStarted,
  sessionCleared,
  sessionEstablished,
} from './authSlice'

// App start: ask the backend for a new access token using the refresh cookie.
// refreshSession() is single-flight, so React StrictMode's double effect is safe.
export const bootstrapSession = () => async (dispatch) => {
  dispatch(bootstrapStarted())
  try {
    const data = await authApi.refreshSession()
    dispatch(sessionEstablished(data))
  } catch {
    dispatch(sessionCleared())
  }
}

export const login = (credentials) => async (dispatch) => {
  const data = await authApi.login(credentials)
  dispatch(sessionEstablished(data))
  return data.user
}

export const changePassword = (payload) => async (dispatch) => {
  const data = await authApi.changePassword(payload)
  dispatch(sessionEstablished(data))
  return data.user
}

export const logout = () => async (dispatch) => {
  try {
    await authApi.logout()
  } catch {
    // Even if the server call fails we still end the local session.
  }
  await queryClient.cancelQueries()
  dispatch(sessionCleared())
  queryClient.clear() // the next person must never see the previous person's data
}
