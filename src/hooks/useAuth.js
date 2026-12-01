import { useMemo } from 'react'
import { useSelector } from 'react-redux'
import { selectAuthStatus, selectUser } from '../features/auth/authSlice'

export function useAuth() {
  const user = useSelector(selectUser)
  const status = useSelector(selectAuthStatus)
  return useMemo(
    () => ({ user, status, isAuthenticated: status === 'authenticated' }),
    [user, status],
  )
}
