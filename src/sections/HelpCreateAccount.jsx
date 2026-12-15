import { Link } from 'react-router'
import './HelpCreateAccount.css'

export default function HelpCreateAccount() {
  return (
    <section>
      <h2 className="help-heading">Create an account</h2>
      <ol className="help-steps">
        <li>
          Open the{' '}
          <Link className="help-link" to="/signup">
            sign up page
          </Link>
          .
        </li>
        <li>
          Enter your first name, last name and email address, then a password, and confirm the
          password. Your email address is your username.
        </li>
        <li>Select Sign up. You are taken to the home page.</li>
      </ol>
      <p>Your password must:</p>
      <ul className="help-list">
        <li>be at least 8 characters long</li>
        <li>not be a common password</li>
        <li>not be only numbers</li>
        <li>not be too similar to your name or email</li>
      </ul>
    </section>
  )
}
