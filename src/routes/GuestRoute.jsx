import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Navigate, Outlet } from 'react-router-dom'
import Loader from '../components/Loader/Loader'
import { bootstrapSession } from '../features/auth/authThunks'
import { selectAuthStatus } from '../features/auth/authSlice'

// For pages like /login: already signed-in people are sent to the dashboard.
export default function GuestRoute() {
  const dispatch = useDispatch()
  const status = useSelector(selectAuthStatus)

  useEffect(() => {
    if (status === 'idle') dispatch(bootstrapSession())
  }, [status, dispatch])

  if (status === 'idle' || status === 'loading') {
    return <Loader fullScreen label="Loading…" />
  }

  if (status === 'authenticated') return <Navigate to="/" replace />

  return <Outlet />
}
