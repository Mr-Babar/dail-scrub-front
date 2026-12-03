import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import Loader from '../components/Loader/Loader'

// Signed-out screens: the pale lavender page; each screen draws its own card.
export default function AuthLayout() {
  return (
    <main className="auth-page">
      <Suspense fallback={<Loader />}>
        <Outlet />
      </Suspense>
    </main>
  )
}
