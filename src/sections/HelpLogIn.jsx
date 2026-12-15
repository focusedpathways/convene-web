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
        not listed. <em>Sign out</em> is at the bottom of the card. Inside an appointment you see
        what you filled in to book it, and you can reschedule or cancel it until 24 hours before the
        start (a payment stays with the visit when you reschedule; a cancelled paid visit is not
        refunded). It also says how long is left until it starts. If you run the business, a small
        settings button on your photo opens your settings: your availability (the days and hours
        clients can book, and how far ahead), your policies (how late clients may cancel or
        reschedule a visit, and how long before you mark a client absent), your contact details and
        photo, your business&rsquo;s branding (name, logo and banner photo) and your password. Also,
        the page lists every client&rsquo;s booking, and a paid booking that needs a new time, or a
        visit that has ended and not been closed out, stays at the top, labelled. Opening one shows
        the client&rsquo;s details and note, and after a visit ends you can mark it{' '}
        <em>completed</em>, <em>attended</em> or <em>no-show</em>. A no-show that the system worked
        out by itself stays at the top for a day, marked <em>please check</em>, until you choose{' '}
        <em>Looks right</em> or change it.
      </p>
      <p>
        Forgotten your password? Choose <em>Forgot your password?</em> on the log in page. Enter
        your email address and we will send a link that lets you choose a new one. The link works
        once.
      </p>
    </section>
  )
}
