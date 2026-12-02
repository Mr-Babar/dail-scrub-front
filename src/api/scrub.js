import { api } from './client'

export const listFeatures = async (signal) => {
  const { data } = await api.get('/scrub/features/', { signal })
  return data // [{code, label, available, allowed}]
}

// Big files (up to 100 MB): no request timeout, progress reported 0-100.
export const uploadFile = async ({ file, branch, onProgress }) => {
  const form = new FormData()
  form.append('file', file)
  if (branch) form.append('branch', branch)
  const { data } = await api.post('/scrub/files/', form, {
    timeout: 0,
    onUploadProgress: (event) => {
      if (onProgress && event.total) onProgress(Math.round((event.loaded * 100) / event.total))
    },
  })
  return data // {id, original_name, columns, preview, ...}
}

export const startJob = async (payload) => {
  const { data } = await api.post('/scrub/jobs/', payload)
  return data
}

export const checkSingle = async (payload) => {
  const { data } = await api.post('/scrub/single/', payload, { timeout: 60000 })
  return data // {job, result}
}

export const listJobs = async (params, signal) => {
  const { data } = await api.get('/scrub/jobs/', { params, signal })
  return data // {count, next, previous, results}
}

export const getJob = async (id, signal) => {
  const { data } = await api.get(`/scrub/jobs/${id}/`, { signal })
  return data
}

export const cancelJob = async (id) => {
  const { data } = await api.post(`/scrub/jobs/${id}/cancel/`)
  return data
}

export const createJobDownloadLink = async ({ id, type }) => {
  const { data } = await api.post(`/scrub/jobs/${id}/download-link/`, { type })
  return data // {url, expires_in}
}
