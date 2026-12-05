import { memo, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  BarChart3,
  Building2,
  Database,
  History,
  LayoutDashboard,
  ListChecks,
  LogOut,
  ScanSearch,
  Settings,
  ShieldCheck,
  Users,
} from 'lucide-react'
import Brand from '../Brand/Brand'
import { logout } from '../../features/auth/authThunks'
import { selectSidebarOpen, sidebarSet } from '../../features/ui/uiSlice'
import { hasAllPermissions, usePermissions } from '../../hooks/usePermission'
import { PERMISSIONS, SCRUB_FEATURE_PERMISSIONS, SCRUB_JOBS_ACCESS } from '../../utils/permissions'

// Sections and their links. Each link lists the permission it needs (none =
// everyone logged in). Cosmetic only: the backend enforces who may call which API.
const NAV_SECTIONS = [
  {
    title: 'Overview',
    items: [{ to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true }],
  },
  {
    title: 'Scrubbing',
    items: [
      { to: '/scrub', label: 'Scrub', icon: ScanSearch, anyOf: SCRUB_FEATURE_PERMISSIONS, end: true },
      { to: '/scrub/jobs', label: 'Scrub jobs', icon: ListChecks, anyOf: SCRUB_JOBS_ACCESS },
      // BLA + TCPA usage (one tab each)
      { to: '/bla/usage', label: 'API usage', icon: BarChart3, permission: PERMISSIONS.BLA_USAGE_VIEW },
    ],
  },
  {
    title: 'Blacklist Alliance',
    items: [{ to: '/bla/bank', label: 'Data Bank', icon: Database, permission: PERMISSIONS.BLA_BANK_VIEW }],
  },
  {
    title: 'Administration',
    items: [
      { to: '/users', label: 'Users', icon: Users, permission: PERMISSIONS.USERS_VIEW },
      { to: '/branches', label: 'Branches', icon: Building2, permission: PERMISSIONS.BRANCHES_MANAGE },
      { to: '/roles', label: 'Roles', icon: ShieldCheck, permission: PERMISSIONS.ROLES_VIEW },
      { to: '/audit', label: 'Audit log', icon: History, permission: PERMISSIONS.AUDIT_VIEW },
      { to: '/settings/company', label: 'Company settings', icon: Settings, permission: PERMISSIONS.COMPANY_MANAGE },
    ],
  },
]

const visible = (permissions, item) =>
  hasAllPermissions(permissions, item.permission) &&
  (!item.anyOf || item.anyOf.some((code) => permissions.has(code)))

const linkClass = ({ isActive }) =>
  isActive ? 'sidebar__link sidebar__link--active' : 'sidebar__link'

/**
 * The white sidebar card. `collapsed` shrinks it to a 64px icon rail; the
 * section headings and labels fade but stay mounted, so links do not jump
 * while the width animates.
 */
function Sidebar({ collapsed = false, onMouseEnter, onMouseLeave }) {
  const dispatch = useDispatch()
  const open = useSelector(selectSidebarOpen)
  const permissions = usePermissions()
  const [signingOut, setSigningOut] = useState(false)
  const close = () => dispatch(sidebarSet(false))
  // The mobile drawer is always shown at full width.
  const isCollapsed = collapsed && !open

  const sections = NAV_SECTIONS.map((section) => ({
    ...section,
    items: section.items.filter((item) => visible(permissions, item)),
  })).filter((section) => section.items.length > 0)

  const handleSignOut = async () => {
    setSigningOut(true)
    await dispatch(logout())
    // ProtectedRoute redirects to /login once the session is cleared.
  }

  const classes = ['sidebar', isCollapsed && 'sidebar--collapsed', open && 'sidebar--open']
    .filter(Boolean)
    .join(' ')

  return (
    <>
      {open && <div className="sidebar-backdrop" onClick={close} aria-hidden="true" />}
      <aside
        className={classes}
        aria-label="Main navigation"
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
      >
        <Brand collapsed={isCollapsed} />
        <nav className="sidebar__nav thin-scrollbar">
          {sections.map((section) => (
            <div key={section.title}>
              <p className="sidebar__section" aria-hidden={isCollapsed}>
                {section.title}
              </p>
              <ul className="sidebar__list">
                {section.items.map((item) => {
                  const Icon = item.icon
                  return (
                    <li key={item.to}>
                      <NavLink to={item.to} end={item.end} onClick={close} title={item.label} className={linkClass}>
                        <span className="sidebar__slot">
                          <Icon className="sidebar__icon" strokeWidth={1.75} aria-hidden="true" />
                        </span>
                        <span className="sidebar__label">{item.label}</span>
                      </NavLink>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>
        <button
          type="button"
          className="sidebar__signout"
          onClick={handleSignOut}
          disabled={signingOut}
          title="Sign out"
        >
          <span className="sidebar__slot">
            <LogOut className="sidebar__icon" strokeWidth={2} aria-hidden="true" />
          </span>
          <span className="sidebar__label">{signingOut ? 'Signing out…' : 'Sign Out'}</span>
        </button>
      </aside>
    </>
  )
}

export default memo(Sidebar)
