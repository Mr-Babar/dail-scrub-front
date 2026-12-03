import { lazy } from 'react'

// Each page is its own JS chunk, loaded only when visited.
export const LoginPage = lazy(() => import('../pages/Login'))
export const DashboardPage = lazy(() => import('../pages/Dashboard'))
export const UsersPage = lazy(() => import('../pages/Users/UsersPage'))
export const BranchesPage = lazy(() => import('../pages/Branches/BranchesPage'))
export const RolesPage = lazy(() => import('../pages/Roles/RolesPage'))
export const AuditPage = lazy(() => import('../pages/Audit/AuditPage'))
export const ScrubPage = lazy(() => import('../pages/Scrub/ScrubPage'))
export const ScrubJobsPage = lazy(() => import('../pages/Scrub/JobsPage'))
export const ScrubJobDetailPage = lazy(() => import('../pages/Scrub/JobDetailPage'))
export const DataBankPage = lazy(() => import('../pages/Bla/DataBankPage'))
export const BlaUsagePage = lazy(() => import('../pages/Bla/UsagePage'))
export const CompanySettingsPage = lazy(() => import('../pages/Company/CompanySettingsPage'))
export const ChangePasswordPage = lazy(() => import('../pages/ChangePassword'))
export const ForbiddenPage = lazy(() => import('../pages/Forbidden'))
export const NotFoundPage = lazy(() => import('../pages/NotFound'))
