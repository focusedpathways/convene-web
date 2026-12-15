import './HelpComingSoon.css'

const comingSoon = [
  [
    'Services',
    'Set up the sessions you offer, their lengths and prices, on a screen of their own. For now they are set up behind the scenes.',
  ],
  [
    'Reminders',
    'Send reminders before a visit automatically. Booking, change, cancellation, password and payment emails already go out.',
  ],
  [
    'More than one owner',
    'Today each installation of the app is run by one owner. Support for several owners, and for several businesses, is planned.',
  ],
]

export default function HelpComingSoon() {
  return (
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
  )
}
