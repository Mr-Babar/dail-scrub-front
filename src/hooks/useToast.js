import { useMemo } from 'react'
import { useDispatch } from 'react-redux'
import { toastAdded } from '../features/ui/uiSlice'

// Stable object: safe to use in dependency arrays.
export function useToast() {
  const dispatch = useDispatch()
  return useMemo(
    () => ({
      success: (message) => dispatch(toastAdded('success', message)),
      error: (message) => dispatch(toastAdded('error', message)),
      info: (message) => dispatch(toastAdded('info', message)),
    }),
    [dispatch],
  )
}
