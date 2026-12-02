import { createBrowserRouter } from 'react-router-dom'
import AuthLayout from '../layouts/AuthLayout'
import DashboardLayout from '../layouts/DashboardLayout'
import RouteError from '../pages/RouteError'
import { PERMISSIONS } from '../utils/permissions'
import {
  AuditPage,
  BranchesPage,
  ChangePasswordPage,
  DashboardPage,
  ForbiddenPage,
  LoginPage,
  NotFoundPage,
  RolesPage,
  UsersPage,
} from './lazyPages'
import GuestRoute from './GuestRoute'
import PermissionRoute from './PermissionRoute'
import ProtectedRoute from './ProtectedRoute'

// One protected page = one permission. The backend checks the same codes.
const guarded = (permission, path, element) => ({
  element: <PermissionRoute permission={permission} />,
  children: [{ path, element }],
})

// Every branch has an error page, so a failing page (or stale app files after a
// deploy) never shows React Router's raw developer screen.
export const router = createBrowserRouter([
  {
    element: <GuestRoute />,
    errorElement: <RouteError />,
    children: [
      {
        element: <AuthLayout />,
        children: [{ path: '/login', element: <LoginPage /> }],
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    errorElement: <RouteError />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          { path: '/', element: <DashboardPage /> },
          { path: '/change-password', element: <ChangePasswordPage /> },
          { path: '/forbidden', element: <ForbiddenPage /> },
          guarded(PERMISSIONS.USERS_VIEW, '/users', <UsersPage />),
          guarded(PERMISSIONS.BRANCHES_MANAGE, '/branches', <BranchesPage />),
          guarded(PERMISSIONS.ROLES_VIEW, '/roles', <RolesPage />),
          guarded(PERMISSIONS.AUDIT_VIEW, '/audit', <AuditPage />),
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
])
