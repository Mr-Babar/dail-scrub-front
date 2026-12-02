import { usePermission } from '../../hooks/usePermission'

// <Can permission="users.create">…</Can> renders children only with the permission.
// `permission` may be one code or a list (all required). Hiding is cosmetic:
// the backend still rejects anything the user is not allowed to do.
export default function Can({ permission, fallback = null, children }) {
  const allowed = usePermission(permission)
  return allowed ? children : fallback
}
