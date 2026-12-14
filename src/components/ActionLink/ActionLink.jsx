import { Link } from 'react-router'
import './ActionLink.css'

// A link styled as a button. `to` stays inside the app; `href` is for everything else.
// With neither, it is a real button for actions that stay on the page.
export default function ActionLink({ variant = 'primary', to, children, ...props }) {
  const className = `action-link ${variant}`

  return to ? (
    <Link className={className} to={to} {...props}>
      {children}
    </Link>
  ) : props.href ? (
    <a className={className} {...props}>
      {children}
    </a>
  ) : (
    <button className={className} type="button" {...props}>
      {children}
    </button>
  )
}
