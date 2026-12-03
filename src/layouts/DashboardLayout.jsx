import { Suspense, useEffect, useRef, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { AlignJustify, ChevronLeft, MapPin } from 'lucide-react'
import { sidebarSet } from '../features/ui/uiSlice'
import { useAuth } from '../hooks/useAuth'
import BranchSwitcher from '../components/Branches/BranchSwitcher'
import Loader from '../components/Loader/Loader'
import Sidebar from '../components/Sidebar/Sidebar'
import UserMenu from '../components/UserMenu/UserMenu'
import { useCompany } from '../queries/useCompany'

// Small delay before a hover-peeked sidebar collapses again, so it does not
// flicker shut when the cursor brushes past its edge.
const HOVER_COLLAPSE_DELAY_MS = 150
const COLLAPSED_KEY = 'ui.sidebarCollapsed'

const readCollapsed = () => {
  try {
    return localStorage.getItem(COLLAPSED_KEY) === '1'
  } catch {
    return false
  }
}

export default function DashboardLayout() {
  const { logoSrc } = useCompany()
  const dispatch = useDispatch()
  const { user } = useAuth()
  const [collapsed, setCollapsed] = useState(readCollapsed)
  // True while the mouse is over a collapsed sidebar: a temporary "peek".
  const [hovered, setHovered] = useState(false)
  const hoverTimeout = useRef(null)

  const effectivelyCollapsed = collapsed && !hovered

  const toggleCollapsed = () => {
    setCollapsed((value) => {
      const next = !value
      try {
        localStorage.setItem(COLLAPSED_KEY, next ? '1' : '0')
      } catch {
        // Private mode etc.: the choice simply is not remembered.
      }
      return next
    })
    setHovered(false)
  }

  const onSidebarEnter = () => {
    if (!collapsed) return
    clearTimeout(hoverTimeout.current)
    setHovered(true)
  }
  const onSidebarLeave = () => {
    clearTimeout(hoverTimeout.current)
    hoverTimeout.current = setTimeout(() => setHovered(false), HOVER_COLLAPSE_DELAY_MS)
  }
  useEffect(() => () => clearTimeout(hoverTimeout.current), [])

  return (
    <div className="app-shell">
      <Sidebar
        collapsed={effectivelyCollapsed}
        onMouseEnter={onSidebarEnter}
        onMouseLeave={onSidebarLeave}
      />

      {/* The round handle on the sidebar card's edge (desktop only). */}
      <button
        type="button"
        className={collapsed ? 'sidebar-toggle sidebar-toggle--collapsed' : 'sidebar-toggle'}
        style={hovered ? { left: 'calc(16px + var(--sidebar-width) - 12px)' } : undefined}
        onClick={toggleCollapsed}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        <ChevronLeft strokeWidth={2.5} aria-hidden="true" />
      </button>

      <div className="app-main">
        <header className="topbar">
          <button
            type="button"
            className="topbar__menu"
            aria-label="Open navigation"
            onClick={() => dispatch(sidebarSet(true))}
          >
            <AlignJustify aria-hidden="true" />
          </button>
          <img src={logoSrc} alt="" className="topbar__mobile-logo" />

          <div className="topbar__workspace">
            <BranchSwitcher />
          </div>

          {/* Part of the design: the white bar running from the workspace card
              to the account icons. Decorative only -- there is no global search. */}
          <div className="topbar__bar" aria-hidden="true" />

          {user?.branch && (
            <span className="topbar__branch" title={`Your branch: ${user.branch.name}`}>
              <MapPin strokeWidth={2} aria-hidden="true" />
              {user.branch.name}
            </span>
          )}

          <div className="topbar__actions">
            <UserMenu />
          </div>
        </header>

        <main className="app-content thin-scrollbar">
          <Suspense fallback={<Loader />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  )
}
