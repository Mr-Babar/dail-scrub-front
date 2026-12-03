import { api } from './client'

// Public: needed on the login page, before anyone is logged in.
export const getPublicConfig = async (signal) => {
  const { data } = await api.get('/config/', { signal, skipAuthRefresh: true })
  return data // {company_name}
}
