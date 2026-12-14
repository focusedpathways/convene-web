import './HelpComingSoon.css'

const comingSoon = [
  [
    'Services and hours',
    'Set up the sessions you offer and the hours you can be booked, on a screen of their own.',
  ],
  [
    'Cancel or reschedule',
    'Change or cancel a booking yourself, and let the owner change any booking. Payments stay non-refundable.',
  ],
  [
    'Email notifications',
    'Send changes, cancellations and reminders automatically. Booking, password and payment emails already go out.',
  ],
  [
    'More than one owner',
    'Today each installation of the app is run by one owner. Support for several owners, and for several businesses, is planned.',
  ],
  ['Your branding', 'Show your business name, logo and color to your clients.'],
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
