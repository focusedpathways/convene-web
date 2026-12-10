import { Link } from 'react-router'

export default function HelpLogIn() {
  return (
    <section>
      <h2 className="help-heading">Log in</h2>
      <p>
        Enter your username and password on the{' '}
        <Link className="help-link" to="/login">
          log in page
        </Link>
        . Use your username, not your email address.
      </p>
    </section>
  )
}
