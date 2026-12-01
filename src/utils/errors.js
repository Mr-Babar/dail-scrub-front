// Turns any thrown error (axios or otherwise) into one predictable shape,
// based on the backend format: {"error": {"code", "message", "details"}}.
const STATUS_MESSAGES = {
  400: 'Please check the information you entered.',
  401: 'Your session has expired. Please sign in again.',
  403: 'You do not have permission to do this.',
  404: 'The requested item was not found.',
  429: 'Too many requests. Please wait a moment and try again.',
  500: 'Server error. Please try again later.',
}

export function normalizeError(error) {
  if (error?.response) {
    const { status, data } = error.response
    const apiError = data?.error
    return {
      status,
      code: apiError?.code ?? 'error',
      message: apiError?.message ?? STATUS_MESSAGES[status] ?? 'Something went wrong.',
      details: apiError?.details && typeof apiError.details === 'object' ? apiError.details : {},
    }
  }
  if (error?.request) {
    return {
      status: 0,
      code: 'network_error',
      message: 'Cannot reach the server. Check your connection and try again.',
      details: {},
    }
  }
  return {
    status: null,
    code: 'unknown',
    message: error?.message || 'Something went wrong.',
    details: {},
  }
}

export const getErrorMessage = (error) => normalizeError(error).message

const joinMessages = (value) => {
  if (Array.isArray(value)) return value.filter((v) => typeof v === 'string').join(' ')
  return typeof value === 'string' ? value : ''
}

// {field: "message"} for the form fields. non_field_errors is excluded.
export function getFieldErrors(error) {
  const { details } = normalizeError(error)
  const fields = {}
  for (const [key, value] of Object.entries(details)) {
    if (key === 'non_field_errors') continue
    const text = joinMessages(value)
    if (text) fields[key] = text
  }
  return fields
}

// A message for the top of a form (not tied to a single field).
export function getFormError(error) {
  const normalized = normalizeError(error)
  const nonField = joinMessages(normalized.details.non_field_errors)
  if (nonField) return nonField
  if (Object.keys(getFieldErrors(error)).length > 0) return ''
  return normalized.message
}

export const isClientError = (error) => {
  const status = error?.response?.status
  return typeof status === 'number' && status >= 400 && status < 500
}
