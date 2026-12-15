import { Link } from 'react-router'

export default function HelpLogIn() {
  return (
    <section>
      <h2 className="help-heading">Log in</h2>
      <p>
        Enter your email address and password on the{' '}
        <Link className="help-link" to="/login">
          log in page
        </Link>
        .
      </p>
      <p>
        If you booked a visit without an account, we created one for you and emailed a one-time
        password. Log in with your email address and that password, and you will be asked to choose
        your own straight away. After you log in, your next three appointments are listed.
      </p>
      <p>
        Each appointment shows just its date and time. Choose one to see everything about it, with a
        button to join the video meeting and one to add it to your calendar; choose <em>Back</em> to
        return. When one ends, it drops off and the next takes its place. Earlier appointments are
        not listed. At the bottom of the card, <em>Your account</em> lets you change your name,
        email and phone (your email address is also how you log in) and your password, and{' '}
        <em>Sign out</em> ends your session.
      </p>
      <p>
        Inside an appointment you see what you filled in to book it, and how long is left until it
        starts. You can reschedule or cancel it until the cut-off the business sets (24 hours before
        the start, unless it chose otherwise). A payment stays with the visit when you reschedule; a
        cancelled paid visit is not refunded. A cancelled visit leaves your list.
      </p>
      <p>
        Forgotten your password? Choose <em>Forgot your password?</em> on the log in page. Enter
        your email address and we will send a link that lets you choose a new one. The link works
        once.
      </p>
    </section>
  )
}
