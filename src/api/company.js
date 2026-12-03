import { api } from './client'

export const getCompanySettings = async (signal) => {
  const { data } = await api.get('/company/settings/', { signal })
  return data
}

// FormData: name, primary_color, logo (file), favicon (file), remove_logo, remove_favicon
export const updateCompanySettings = async (form) => {
  const { data } = await api.patch('/company/settings/', form)
  return data
}
