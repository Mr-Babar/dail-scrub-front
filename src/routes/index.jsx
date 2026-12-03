import { createBrowserRouter } from 'react-router-dom'
import AuthLayout from '../layouts/AuthLayout'
import DashboardLayout from '../layouts/DashboardLayout'
import RouteError from '../pages/RouteError'
import { PERMISSIONS, SCRUB_FEATURE_PERMISSIONS, SCRUB_JOBS_ACCESS } from '../utils/permissions'
import {
  AuditPage,
  BlaUsagePage,
  BranchesPage,
  CompanySettingsPage,
  DataBankPage,
  ChangePasswordPage,
  DashboardPage,
  ForbiddenPage,
  LoginPage,
  NotFoundPage,
  RolesPage,
  ScrubJobDetailPage,
  ScrubJobsPage,
  ScrubPage,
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
          guarded(PERMISSIONS.COMPANY_MANAGE, '/settings/company', <CompanySettingsPage />),
          {
            element: <PermissionRoute anyOf={SCRUB_FEATURE_PERMISSIONS} />,
            children: [{ path: '/scrub', element: <ScrubPage /> }],
          },
          {
            element: <PermissionRoute anyOf={SCRUB_JOBS_ACCESS} />,
            children: [
              { path: '/scrub/jobs', element: <ScrubJobsPage /> },
              { path: '/scrub/jobs/:jobId', element: <ScrubJobDetailPage /> },
            ],
          },
          guarded(PERMISSIONS.BLA_BANK_VIEW, '/bla/bank', <DataBankPage />),
          guarded(PERMISSIONS.BLA_USAGE_VIEW, '/bla/usage', <BlaUsagePage />),
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
])
