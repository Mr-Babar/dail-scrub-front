import { api, XHR_HEADERS, refreshSession } from './client'

export const login = async ({ email, password }) => {
  const { data } = await api.post(
    '/auth/login/',
    { email: email.trim().toLowerCase(), password },
    { skipAuthRefresh: true },
  )
  return data // {access, user}
}

export { refreshSession }

export const logout = async () => {
  await api.post('/auth/logout/', null, { headers: XHR_HEADERS, skipAuthRefresh: true })
}

export const getMe = async () => {
  const { data } = await api.get('/auth/me/')
  return data
}

export const updateMe = async (payload) => {
  const { data } = await api.patch('/auth/me/', payload)
  return data
}

export const changePassword = async ({ current_password, new_password }) => {
  const { data } = await api.post(
    '/auth/change-password/',
    { current_password, new_password },
    { headers: XHR_HEADERS },
  )
  return data // {access, user}
}
