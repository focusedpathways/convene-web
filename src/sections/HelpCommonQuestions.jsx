import './HelpCommonQuestions.css'

export default function HelpCommonQuestions() {
  return (
    <section>
      <h2 className="help-heading">Common questions</h2>
      <h3 className="help-question">Why was I logged out?</h3>
      <p>Refreshing the page, closing the tab or typing a new address logs you out.</p>
      <h3 className="help-question">Why was my email address rejected?</h3>
      <p>Each email address can be used for one account only, whatever the capitalization.</p>
      <h3 className="help-question">Where is my video meeting link?</h3>
      <p>
        It is in your booking email and in the calendar file, and under Your appointments once you
        log in. The link opens a page that lets you in 15 minutes before the start.
      </p>
    </section>
  )
}
