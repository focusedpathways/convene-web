import './HelpCommonQuestions.css'

export default function HelpCommonQuestions() {
  return (
    <section>
      <h2 className="help-heading">Common questions</h2>
      <h3 className="help-question">Why was I logged out?</h3>
      <p>Refreshing the page, closing the tab or typing a new address logs you out.</p>
      <h3 className="help-question">Why was my email address rejected?</h3>
      <p>Each email address can be used for one account only, whatever the capitalization.</p>
      <h3 className="help-question">Why can I not pick a day or time?</h3>
      <p>
        Only days and times the business is open are offered, and a time must be at least 24 hours
        away and no further ahead than the business allows. Times already booked, or held for
        someone who is paying, are not shown.
      </p>
      <h3 className="help-question">I did not get my email</h3>
      <p>
        Check your spam or junk folder, and that you typed your email address correctly. The
        confirmation comes from the business&rsquo;s own email address.
      </p>
      <h3 className="help-question">Can I get a refund?</h3>
      <p>
        Payments are non-refundable. The one exception handled for you is a payment that arrived
        after your held time was lost; we then find you a new time at no charge.
      </p>
      <h3 className="help-question">Where is my video meeting link?</h3>
      <p>
        It is in your booking email and in the calendar file, and when you open the visit under
        Appointments once you log in. The link opens a page that lets you in 15 minutes before the
        start.
      </p>
    </section>
  )
}
