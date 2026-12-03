import { api } from './client'

export const getBankPage = async (params, signal) => {
  const { data } = await api.get('/bla/bank/', { params, signal })
  return data // {results, next_after}
}

export const getBankSummary = async (params, signal) => {
  const { data } = await api.get('/bla/bank/summary/', { params, signal })
  return data // {total, clean, flagged}
}

export const listAreaCodes = async (params, signal) => {
  const { data } = await api.get('/bla/area-codes/', { params, signal })
  return data // [{area_code, total, clean, flagged}]
}

// Data Bank CSV is built in the background, then downloaded with a one-time link.
export const listExports = async (signal) => {
  const { data } = await api.get('/bla/bank/exports/', { params: { page_size: 10 }, signal })
  return data // {count, results: [export]}
}

export const createExport = async (payload) => {
  const { data } = await api.post('/bla/bank/exports/', payload)
  return data
}

export const createExportDownloadLink = async (id) => {
  const { data } = await api.post(`/bla/bank/exports/${id}/download-link/`)
  return data // {url, expires_in}
}

export const getUsage = async (params, signal) => {
  const { data } = await api.get('/bla/usage/', { params, signal })
  return data // {days, totals, per_day}
}
