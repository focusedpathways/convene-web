import { Link } from 'react-router'

export default function HelpLogIn() {
  return (
    <section>
      <h2 className="help-heading">Log in</h2>
      <p>
        Enter your email address (or username) and password on the{' '}
        <Link className="help-link" to="/login">
          log in page
        </Link>
        .
      </p>
      <p>
        If you booked a visit without an account, we created one for you and emailed a one-time
        password. Log in with your email address and that password, and you will be asked to choose
        your own straight away.
      </p>
    </section>
  )
}
