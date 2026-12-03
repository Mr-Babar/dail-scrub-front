import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { KeyRound, LayoutDashboard, LogOut } from 'lucide-react'
import { logout } from '../../features/auth/authThunks'
import { useAuth } from '../../hooks/useAuth'
import { getPositionLabel } from '../../utils/positions'
import Avatar from '../Avatar/Avatar'

/**
 * Avatar-triggered account menu: the top bar shows only the bubble; name,
 * email, position and sign-out live in the card it opens.
 */
export default function UserMenu() {
  const { user } = useAuth()
  const dispatch = useDispatch()
  const [open, setOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const containerRef = useRef(null)
  const menuId = useId()

  const close = useCallback(() => setOpen(false), [])

  useEffect(() => {
    if (!open) return undefined
    const handlePointerDown = (event) => {
      if (!containerRef.current?.contains(event.target)) close()
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') close()
    }
    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, close])

  const handleLogout = async () => {
    setLoggingOut(true)
    await dispatch(logout())
    // ProtectedRoute redirects to /login once the session is cleared.
  }

  if (!user) return null

  return (
    <div className="user-menu" ref={containerRef}>
      <button
        type="button"
        className="user-menu__trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`Account: ${user.name}`}
        title={user.name}
        onClick={() => setOpen((value) => !value)}
      >
        <Avatar name={user.name} size="md" />
      </button>
      {open && (
        <div className="user-menu__dropdown" id={menuId} role="menu">
          <div className="user-menu__band" aria-hidden="true" />
          <div className="user-menu__profile">
            <Avatar name={user.name} size="xl" />
            <p className="user-menu__name">{user.name}</p>
            <p className="user-menu__email">{user.email}</p>
            <span className="user-menu__role">{getPositionLabel(user.position)}</span>
          </div>
          <nav className="user-menu__nav">
            <Link to="/" className="user-menu__item" role="menuitem" onClick={close}>
              <LayoutDashboard strokeWidth={1.75} aria-hidden="true" />
              Dashboard
            </Link>
            <Link to="/change-password" className="user-menu__item" role="menuitem" onClick={close}>
              <KeyRound strokeWidth={1.75} aria-hidden="true" />
              Change password
            </Link>
          </nav>
          <div className="user-menu__footer">
            <button
              type="button"
              className="user-menu__signout"
              role="menuitem"
              onClick={handleLogout}
              disabled={loggingOut}
            >
              <LogOut strokeWidth={2} aria-hidden="true" />
              {loggingOut ? 'Signing out…' : 'Sign out'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
