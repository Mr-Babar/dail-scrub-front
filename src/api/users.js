import { api } from './client'

export const listUsers = async (params, signal) => {
  const { data } = await api.get('/users/', { params, signal })
  return data // {count, next, previous, results}
}

export const getUser = async (id, signal) => {
  const { data } = await api.get(`/users/${id}/`, { signal })
  return data
}

export const createUser = async (payload) => {
  const { data } = await api.post('/users/', payload)
  return data
}

export const updateUser = async (id, payload) => {
  const { data } = await api.patch(`/users/${id}/`, payload)
  return data
}

export const deactivateUser = async (id) => {
  const { data } = await api.post(`/users/${id}/deactivate/`)
  return data
}

export const activateUser = async (id) => {
  const { data } = await api.post(`/users/${id}/activate/`)
  return data
}
