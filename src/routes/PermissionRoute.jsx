import { Navigate, Outlet } from 'react-router-dom'
import { useHasAnyPermission, usePermission } from '../hooks/usePermission'

// UX guard only. The backend still rejects forbidden API calls on its own.
// `permission`: one code or a list (ALL required). `anyOf`: a list (at least ONE required).
export default function PermissionRoute({ permission, anyOf }) {
  const hasAll = usePermission(permission)
  const hasAny = useHasAnyPermission(anyOf ?? [])
  const allowed = hasAll && (!anyOf || hasAny)
  if (!allowed) return <Navigate to="/forbidden" replace />
  return <Outlet />
}
