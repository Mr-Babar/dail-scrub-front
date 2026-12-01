import { memo } from 'react'
import { NavLink } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { selectSidebarOpen, sidebarSet } from '../../features/ui/uiSlice'
import { useRole } from '../../hooks/useRole'
import { ROLES } from '../../utils/roles'

const ICONS = {
  dashboard: 'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z',
  users:
    'M16 11a4 4 0 1 0-8 0 4 4 0 0 0 8 0zM4 21a8 8 0 0 1 16 0',
  branches: 'M4 21V7l8-4 8 4v14M9 21v-6h6v6M8 10h.01M12 10h.01M16 10h.01',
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

// Cosmetic only: the backend enforces who may call which API.
const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: 'dashboard', end: true, roles: Object.values(ROLES) },
  { to: '/users', label: 'Users', icon: 'users', roles: [ROLES.COMPANY_ADMIN, ROLES.BRANCH_HEAD] },
  { to: '/branches', label: 'Branches', icon: 'branches', roles: [ROLES.COMPANY_ADMIN] },
]

function Sidebar() {
  const dispatch = useDispatch()
  const open = useSelector(selectSidebarOpen)
  const { role } = useRole()
  const items = NAV_ITEMS.filter((item) => item.roles.includes(role))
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
