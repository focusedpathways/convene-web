import { Link } from 'react-router'
import './NotFoundMessage.css'

export default function NotFoundMessage() {
  return (
    <>
      <h1 className="not-found-title">Page not found</h1>
      <Link to="/" className="not-found-link">
        Back home
      </Link>
    </>
  )
}
