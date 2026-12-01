import { createBrowserRouter } from 'react-router-dom'
import AuthLayout from '../layouts/AuthLayout'
import DashboardLayout from '../layouts/DashboardLayout'
import { ROLES } from '../utils/roles'
import {
  BranchesPage,
  ChangePasswordPage,
  DashboardPage,
  ForbiddenPage,
  LoginPage,
  NotFoundPage,
  UsersPage,
} from './lazyPages'
import GuestRoute from './GuestRoute'
import ProtectedRoute from './ProtectedRoute'
import RoleRoute from './RoleRoute'

export const router = createBrowserRouter([
  {
    element: <GuestRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [{ path: '/login', element: <LoginPage /> }],
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          { path: '/', element: <DashboardPage /> },
          { path: '/change-password', element: <ChangePasswordPage /> },
          { path: '/forbidden', element: <ForbiddenPage /> },
          {
            element: <RoleRoute allow={[ROLES.COMPANY_ADMIN, ROLES.BRANCH_HEAD]} />,
            children: [{ path: '/users', element: <UsersPage /> }],
          },
          {
            element: <RoleRoute allow={[ROLES.COMPANY_ADMIN]} />,
            children: [{ path: '/branches', element: <BranchesPage /> }],
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
])
