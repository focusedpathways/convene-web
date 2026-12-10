import { Link } from 'react-router'
import './Help.css'

// User-facing help. Update this page whenever a user-visible feature changes.
const comingSoon = [
  ['Sign out', 'End your session with a button.'],
  ['Services', 'Set up the appointment types you offer and how long each one lasts.'],
  ['Availability', 'Choose the hours when you can be booked.'],
  ['Appointments', 'Let clients book a time, and view, reschedule or cancel bookings.'],
  ['Video meetings', 'Meet your client by video from the appointment.'],
  ['Email notifications', 'Send confirmations, changes and cancellations automatically.'],
  ['Your branding', 'Show your business name, logo and color to your clients.'],
]

export default function Help() {
  return (
    <article className="help">
      <h1 className="help-title">Help</h1>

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
          <li>Enter a username, your email address and a password, then confirm the password.</li>
          <li>Select Sign up. You are taken to the home page.</li>
        </ol>
        <p>Your password must:</p>
        <ul className="help-list">
          <li>be at least 8 characters long</li>
          <li>not be a common password</li>
          <li>not be only numbers</li>
          <li>not be too similar to your username or email</li>
        </ul>
      </section>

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

      <section>
        <h2 className="help-heading">Common questions</h2>
        <h3 className="help-question">Why was I logged out?</h3>
        <p>Refreshing the page, closing the tab or typing a new address logs you out.</p>
        <h3 className="help-question">Why was my email address rejected?</h3>
        <p>Each email address can be used for one account only, whatever the capitalization.</p>
      </section>

      <section>
        <h2 className="help-heading">Coming soon</h2>
        <p>These features are planned and not available yet.</p>
        <dl className="help-features">
          {comingSoon.map(([name, description]) => (
            <div key={name}>
              <dt className="help-feature">{name}</dt>
              <dd>{description}</dd>
            </div>
          ))}
        </dl>
      </section>
    </article>
  )
}
