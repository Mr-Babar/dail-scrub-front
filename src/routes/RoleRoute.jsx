import { Navigate, Outlet } from 'react-router-dom'
import { useRole } from '../hooks/useRole'

// UX guard only. The backend still rejects forbidden API calls on its own.
export default function RoleRoute({ allow }) {
  const { role } = useRole()
  if (!allow.includes(role)) return <Navigate to="/forbidden" replace />
  return <Outlet />
}
