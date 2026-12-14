import { Link, Outlet, useNavigate } from 'react-router'
import { logout } from '../api/auth.js'
import { useAuth } from '../auth/AuthContext.js'

export default function Layout() {
  const { token, signOut } = useAuth()
  const navigate = useNavigate()

  async function handleSignOut() {
    await logout(token)
    signOut()
    navigate('/login')
  }

  return (
    <div className="mx-auto max-w-3xl p-6">
      <header className="mb-8 flex items-center justify-between border-b pb-4">
        <Link to="/" className="text-xl font-semibold">
          Convene
        </Link>
        {token && (
          <nav aria-label="Account" className="flex items-center gap-5">
            <Link to="/appointments" className="underline">
              Appointments
            </Link>
            <button type="button" className="underline" onClick={handleSignOut}>
              Sign out
            </button>
          </nav>
        )}
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  )
}
