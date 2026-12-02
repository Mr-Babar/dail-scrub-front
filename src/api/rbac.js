import { api } from './client'

// Permission catalog (not paginated):
// [{code, name, description, category, is_feature, allowed_positions: [...]}]
export const listPermissions = async (signal) => {
  const { data } = await api.get('/permissions/', { signal })
  return data
}

// Paginated roles the caller may see: {count, next, previous, results: [role]}.
// params: page, page_size, search, scope, branch, position, assignable_to
export const listRoles = async (params, signal) => {
  const { data } = await api.get('/roles/', { params, signal })
  return data
}

// payload: {name, description, position, branch, permissions: [codes]}
export const createRole = async (payload) => {
  const { data } = await api.post('/roles/', payload)
  return data
}

// payload: subset of {name, description, permissions}. Position/branch never change.
export const updateRole = async (id, payload) => {
  const { data } = await api.patch(`/roles/${id}/`, payload)
  return data
}

export const deleteRole = async (id) => {
  await api.delete(`/roles/${id}/`)
}

// {user_id, roles: [role], effective: [codes], can_change: [role ids]}
export const getUserRoles = async (userId, signal) => {
  const { data } = await api.get(`/users/${userId}/roles/`, { signal })
  return data
}

// `roles` is the FULL list of role ids the user should have.
export const setUserRoles = async (userId, roles) => {
  const { data } = await api.put(`/users/${userId}/roles/`, { roles })
  return data
}
