import { Link } from 'react-router'

const areas = [
  [
    'Availability',
    'The days and hours clients can book (one stretch per day, and untick a day to close it), and how many days ahead they may book.',
  ],
  [
    'Services',
    'What clients can pick when they book: a name, a short description, a length (15 to 120 minutes) and a price, or leave the price empty for a free visit. Untick Clients can book this to hide a service. A service nobody has booked can be deleted (Delete this service, then Yes, delete); one with visits on record can only be hidden, so past visits keep their record. One service must stay on.',
  ],
  [
    'Policies',
    'How late clients may cancel or reschedule, and how long after the start before a client who has not joined the video meeting is marked a no-show.',
  ],
  [
    'Contact details',
    'Your name, photo, one-line description, up to two phone numbers, email and profile address, as shown on your card and in the contact file visitors save.',
  ],
  [
    'Branding',
    'Your business name, logo and banner photo. The name is always shown in capitals beside your logo. Pictures can be JPEG, PNG or WebP, up to 5 MB.',
  ],
  [
    'Your account',
    'Your own name, email and phone, and a link to change your password. Your email address is also how you log in.',
  ],
]

export default function HelpRunningTheBusiness() {
  return (
    <section>
      <h2 className="help-heading">If you run the business</h2>
      <p>
        When you are{' '}
        <Link className="help-link" to="/login">
          logged in
        </Link>{' '}
        as the owner, a small settings button sits on your photo. It opens a short menu, one row for
        each area; every screen has <em>Back</em> on the left and <em>Save changes</em> on the
        right. Under the menu, <em>Video minutes</em> shows how many video minutes you have used and
        how many are left in any 30 days. Each person in a meeting counts, so a 30-minute visit uses
        60. When the minutes run out, new bookings are made without a video link.
      </p>
      <dl className="help-features">
        {areas.map(([name, description]) => (
          <div key={name}>
            <dt className="help-feature">{name}</dt>
            <dd>{description}</dd>
          </div>
        ))}
      </dl>
      <p>
        Your appointments page lists every client&rsquo;s booking. A paid booking that needs a new
        time, or a visit that has ended and not been closed out, stays at the top, labelled. Opening
        one shows the client&rsquo;s details and note, and after a visit ends you can mark it{' '}
        <em>completed</em>, <em>attended</em> or <em>no-show</em>. A no-show that the system worked
        out by itself stays at the top for a day, marked <em>please check</em>, until you choose{' '}
        <em>Looks right</em> or change it. You can also cancel or reschedule any visit before it
        starts.
      </p>
    </section>
  )
}
