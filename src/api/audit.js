import { api } from './client'

export const listAuditLogs = async (params, signal) => {
  const { data } = await api.get('/audit/', { params, signal })
  return data // {count, next, previous, results}
}
