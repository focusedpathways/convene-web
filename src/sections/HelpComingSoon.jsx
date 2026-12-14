import './HelpComingSoon.css'

const comingSoon = [
  ['Sign out', 'End your session with a button.'],
  [
    'Booking a visit',
    'Free sessions can be booked with Schedule a visit on the contact card. Paid sessions are paid for by card in the same card, after the review step: your time is held for 15 minutes while you pay.',
  ],
  [
    'Services and hours',
    'Set up the sessions you offer and the hours you can be booked, on a screen of their own.',
  ],
  [
    'Cancel or reschedule',
    'Change or cancel a booking yourself, and see all bookings if you run the business.',
  ],
  ['Video meetings', 'Meet your client by video from the appointment.'],
  [
    'Email notifications',
    'Send changes, cancellations and reminders automatically. Booking emails already go out.',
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
