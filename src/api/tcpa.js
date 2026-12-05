import { api } from './client'

// Paid TCPA Litigator requests (same shape as BLA usage). Free result polls are not counted.
export const getUsage = async (params, signal) => {
  const { data } = await api.get('/tcpa/usage/', { params, signal })
  return data // {days, totals, per_day}
}
