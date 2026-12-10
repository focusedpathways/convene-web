import './HelpCommonQuestions.css'

export default function HelpCommonQuestions() {
  return (
    <section>
      <h2 className="help-heading">Common questions</h2>
      <h3 className="help-question">How do I share a contact card?</h3>
      <p>Select Share card below it. If your device cannot share, the link is copied for you.</p>
      <h3 className="help-question">How do I save someone’s contact details?</h3>
      <p>On their contact card, select Save to contacts, then open the downloaded file.</p>
      <h3 className="help-question">Why was I logged out?</h3>
      <p>Refreshing the page, closing the tab or typing a new address logs you out.</p>
      <h3 className="help-question">Why was my email address rejected?</h3>
      <p>Each email address can be used for one account only, whatever the capitalization.</p>
    </section>
  )
}
