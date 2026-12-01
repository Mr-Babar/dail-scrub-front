import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import Loader from '../components/Loader/Loader'
import { bootstrapSession } from '../features/auth/authThunks'
import { selectAuthStatus, selectUser } from '../features/auth/authSlice'

// Also restores the session on page reload (refresh cookie -> new access token).
export default function ProtectedRoute() {
  const dispatch = useDispatch()
  const location = useLocation()
  const status = useSelector(selectAuthStatus)
  const user = useSelector(selectUser)

  useEffect(() => {
    if (status === 'idle') dispatch(bootstrapSession())
  }, [status, dispatch])

  if (status === 'idle' || status === 'loading') {
    return <Loader fullScreen label="Restoring your session…" />
  }

  if (status !== 'authenticated') {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (user?.must_change_password && location.pathname !== '/change-password') {
    return <Navigate to="/change-password" replace />
  }

  return <Outlet />
}
