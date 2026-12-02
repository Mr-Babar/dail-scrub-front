import { Navigate, Outlet } from 'react-router-dom'
import { usePermission } from '../hooks/usePermission'

// UX guard only. The backend still rejects forbidden API calls on its own.
// `permission` may be one code or a list (all required).
export default function PermissionRoute({ permission }) {
  const allowed = usePermission(permission)
  if (!allowed) return <Navigate to="/forbidden" replace />
  return <Outlet />
}
