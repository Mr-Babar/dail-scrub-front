import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { sidebarSet } from '../features/ui/uiSlice'
import { useAuth } from '../hooks/useAuth'
import BranchSwitcher from '../components/Branches/BranchSwitcher'
import Loader from '../components/Loader/Loader'
import Sidebar from '../components/Sidebar/Sidebar'
import UserMenu from '../components/UserMenu/UserMenu'

export default function DashboardLayout() {
  const dispatch = useDispatch()
  const { user } = useAuth()

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="app-main">
        <header className="topbar">
          <button
            type="button"
            className="topbar__menu"
            aria-label="Open navigation"
            onClick={() => dispatch(sidebarSet(true))}
          >
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div className="topbar__spacer" />
          {user?.branch && <span className="topbar__branch">{user.branch.name}</span>}
          <BranchSwitcher />
          <UserMenu />
        </header>
        <main className="app-content">
          <Suspense fallback={<Loader />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  )
}
