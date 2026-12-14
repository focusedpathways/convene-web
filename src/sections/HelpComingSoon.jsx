import './HelpComingSoon.css'

const comingSoon = [
  ['Sign out', 'End your session with a button.'],
  [
    'Booking a visit',
    'Free sessions can be booked with Schedule a visit on the contact card. Paid sessions cannot be booked yet, because payment is not set up.',
  ],
  ['Services', 'Set up the appointment types you offer and how long each one lasts.'],
  ['Availability', 'Choose the hours when you can be booked.'],
  ['Appointments', 'Let clients book a time, and view, reschedule or cancel bookings.'],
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
