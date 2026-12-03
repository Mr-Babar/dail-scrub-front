import { memo } from 'react'
import { NavLink } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { selectSidebarOpen, sidebarSet } from '../../features/ui/uiSlice'
import { hasAllPermissions, usePermissions } from '../../hooks/usePermission'
import { PERMISSIONS, SCRUB_FEATURE_PERMISSIONS, SCRUB_JOBS_ACCESS } from '../../utils/permissions'

const ICONS = {
  dashboard: 'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z',
  users:
    'M16 11a4 4 0 1 0-8 0 4 4 0 0 0 8 0zM4 21a8 8 0 0 1 16 0',
  branches: 'M4 21V7l8-4 8 4v14M9 21v-6h6v6M8 10h.01M12 10h.01M16 10h.01',
  roles: 'M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM9 12l2 2 4-4',
  audit: 'M9 4h6M9 2h6v4H9zM6 4H5a1 1 0 0 0-1 1v15a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1h-1M8 11h8M8 15h5',
  scrub: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5M8 11l2 2 4-4',
  jobs: 'M4 6h16M4 12h16M4 18h10M18 16l2 2 3-4',
  bank: 'M4 7c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 7v10c0 1.7 3.6 3 8 3s8-1.3 8-3V7M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  usage: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
}

function NavIcon({ name }) {
  return (
    <svg
      className="sidebar__icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={ICONS[name]} />
    </svg>
  )
}

// Each item lists the permission it needs (none = everyone logged in).
// Cosmetic only: the backend enforces who may call which API.
const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: 'dashboard', end: true },
  { to: '/users', label: 'Users', icon: 'users', permission: PERMISSIONS.USERS_VIEW },
  { to: '/branches', label: 'Branches', icon: 'branches', permission: PERMISSIONS.BRANCHES_MANAGE },
  { to: '/roles', label: 'Roles', icon: 'roles', permission: PERMISSIONS.ROLES_VIEW },
  { to: '/audit', label: 'Audit log', icon: 'audit', permission: PERMISSIONS.AUDIT_VIEW },
  { to: '/scrub', label: 'Scrub', icon: 'scrub', anyOf: SCRUB_FEATURE_PERMISSIONS, end: true },
  { to: '/scrub/jobs', label: 'Scrub jobs', icon: 'jobs', anyOf: SCRUB_JOBS_ACCESS },
  { to: '/bla/bank', label: 'Data Bank', icon: 'bank', permission: PERMISSIONS.BLA_BANK_VIEW },
  { to: '/bla/usage', label: 'BLA API usage', icon: 'usage', permission: PERMISSIONS.BLA_USAGE_VIEW },
]

const visible = (permissions, item) =>
  hasAllPermissions(permissions, item.permission) &&
  (!item.anyOf || item.anyOf.some((code) => permissions.has(code)))

function Sidebar() {
  const dispatch = useDispatch()
  const open = useSelector(selectSidebarOpen)
  const permissions = usePermissions()
  const items = NAV_ITEMS.filter((item) => visible(permissions, item))
  const close = () => dispatch(sidebarSet(false))

  return (
    <>
      {open && <div className="sidebar-backdrop" onClick={close} aria-hidden="true" />}
      <aside className={open ? 'sidebar sidebar--open' : 'sidebar'} aria-label="Main navigation">
        <div className="sidebar__brand">
          <span className="sidebar__logo" aria-hidden="true">
            DS
          </span>
          <span className="sidebar__name">Dail Scrub</span>
        </div>
        <nav>
          <ul className="sidebar__list">
            {items.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={close}
                  className={({ isActive }) =>
                    isActive ? 'sidebar__link sidebar__link--active' : 'sidebar__link'
                  }
                >
                  <NavIcon name={item.icon} />
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  )
}

export default memo(Sidebar)
