import { api } from './client'

export const listBranches = async (params, signal) => {
  const { data } = await api.get('/branches/', { params, signal })
  return data // {count, next, previous, results}
}

export const createBranch = async (payload) => {
  const { data } = await api.post('/branches/', payload)
  return data
}

export const updateBranch = async (id, payload) => {
  const { data } = await api.patch(`/branches/${id}/`, payload)
  return data
}
