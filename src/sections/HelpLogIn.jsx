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
        your own straight away. After you log in, your appointments are listed.
      </p>
      <p>
        When you are logged in, <em>Appointments</em> and <em>Sign out</em> are at the top of the
        page. If you run the business, your appointments page lists every client&rsquo;s booking
        with their details.
      </p>
      <p>
        Forgotten your password? Choose <em>Forgot your password?</em> on the log in page. Enter
        your email address and we will send a link that lets you choose a new one. The link works
        once.
      </p>
    </section>
  )
}
