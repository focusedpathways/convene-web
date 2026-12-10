import { Link } from 'react-router'
import './NotFound.css'

export default function NotFound() {
  return (
    <>
      <h1 className="not-found-title">Page not found</h1>
      <Link to="/" className="not-found-link">
        Back home
      </Link>
    </>
  )
}
