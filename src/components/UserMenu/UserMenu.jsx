import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { logout } from '../../features/auth/authThunks'
import { useAuth } from '../../hooks/useAuth'
import { getPositionLabel } from '../../utils/positions'
import Avatar from '../Avatar/Avatar'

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
        onClick={() => setOpen((value) => !value)}
      >
        <Avatar name={user.name} size="sm" />
        <span className="user-menu__name">{user.name}</span>
      </button>
      {open && (
        <div className="user-menu__dropdown" id={menuId} role="menu">
          <div className="user-menu__profile">
            <strong>{user.name}</strong>
            <span>{user.email}</span>
            <span className="user-menu__role">{getPositionLabel(user.position)}</span>
          </div>
          <Link to="/change-password" className="user-menu__item" role="menuitem" onClick={close}>
            Change password
          </Link>
          <button
            type="button"
            className="user-menu__item user-menu__item--danger"
            role="menuitem"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            {loggingOut ? 'Signing out…' : 'Log out'}
          </button>
        </div>
      )}
    </div>
  )
}
