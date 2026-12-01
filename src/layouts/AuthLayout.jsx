import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import Loader from '../components/Loader/Loader'

export default function AuthLayout() {
  return (
    <main className="auth-layout">
      <div className="auth-card">
        <div className="auth-card__brand">
          <span className="sidebar__logo" aria-hidden="true">
            DS
          </span>
          <h1 className="auth-card__title">Dail Scrub</h1>
        </div>
        <Suspense fallback={<Loader />}>
          <Outlet />
        </Suspense>
      </div>
    </main>
  )
}
