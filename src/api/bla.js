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

export const createBankDownloadLink = async (payload) => {
  const { data } = await api.post('/bla/bank/download-link/', payload)
  return data // {url, expires_in}
}

export const getUsage = async (params, signal) => {
  const { data } = await api.get('/bla/usage/', { params, signal })
  return data // {days, totals, per_day}
}
