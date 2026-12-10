import { Link, Outlet } from 'react-router'

export default function Layout() {
  return (
    <div className="mx-auto max-w-3xl p-6">
      <header className="mb-8 border-b pb-4">
        <Link to="/" className="text-xl font-semibold">
          Convene
        </Link>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  )
}
