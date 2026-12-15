import { Link } from 'react-router'

export default function HelpBookingAVisit() {
  return (
    <section>
      <h2 className="help-heading">Book a visit</h2>
      <p>
        Select <em>Schedule a visit</em> on the{' '}
        <Link className="help-link" to="/schedule">
          contact card
        </Link>
        . You do not need an account first. One step shows at a time, and you can go back to change
        an earlier one:
      </p>
      <ol className="help-steps">
        <li>
          <strong>Day and time.</strong> Pick a day on the calendar, then a time. Only times that
          are really open are shown, in the business&rsquo;s time zone (the short zone name, such as
          EST, is shown beside the day).
        </li>
        <li>
          <strong>Session.</strong> Each session shows its length and price. One that would run past
          the end of the open hours at your chosen time is switched off and marked &ldquo;Too long
          for this time&rdquo;. Go back and pick an earlier time to use it.
        </li>
        <li>
          <strong>Your details.</strong> First name, last name and email are required. Phone and a
          note are optional.
        </li>
        <li>
          <strong>Review.</strong> Check everything, then confirm. A short automatic check makes
          sure you are a person; most people never see it.
        </li>
        <li>
          <strong>Payment</strong> (paid sessions only). Enter your card in the form inside the card
          and select Pay. Your time is held for 15 minutes while you pay. If it runs out, start
          again from the review step.
        </li>
      </ol>
      <p>
        If the card does not show everything, a <em>Scroll for more</em> button appears at the
        bottom. Select it, or scroll with your finger or mouse.
      </p>

      <h3 className="help-question">After you book</h3>
      <ul className="help-list">
        <li>A confirmation is emailed to you, and the business is told too.</li>
        <li>
          <em>Add to calendar</em> saves the visit to your calendar app, with the video meeting link
          in its location.
        </li>
        <li>
          If you did not have an account, we made one with your email address. Your email includes a
          one-time password: log in with it, and you will choose your own.
        </li>
        <li>
          Every visit has its own video meeting. Its link is in your email and in the calendar file,
          and appears as <em>Join video meeting</em> when you open the visit under Appointments. The
          link opens a page that lets you into the meeting from 15 minutes before the start until an
          hour after the end, so you can leave and come back if you have trouble. Before then, the
          page tells you when it opens. If you open the link without being logged in, it asks for
          the email address you booked with, so we know you were there.
        </li>
      </ul>

      <h3 className="help-question">Payments</h3>
      <ul className="help-list">
        <li>
          Payments are by card and are processed by Stripe. Your card number never reaches us.
        </li>
        <li>
          Payments are non-refundable, including when a visit is missed. If you do not enter the
          meeting within 10 minutes of the start, the visit is marked a no-show.
        </li>
        <li>
          If you pay just as your hold runs out and someone else has taken the time, your payment is
          kept safe and we will email you to choose a new time. You will not need to pay again, and
          Appointments shows &ldquo;Paid: we will email you to choose a new time&rdquo;.
        </li>
      </ul>
    </section>
  )
}
