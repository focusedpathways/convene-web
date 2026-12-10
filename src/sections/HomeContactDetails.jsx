import ContactLink from '../components/ContactLink/ContactLink.jsx'
import { profile } from '../data/profile.js'
import './HomeContactDetails.css'

// Shown without "https://" to keep it short. On narrow cards it wraps before the path.
function WebAddress({ url }) {
  const { host, pathname } = new URL(url)

  return (
    <>
      <span className="inline-block max-w-full">{host}</span>
      <wbr />
      <span className="inline-block max-w-full">{pathname}</span>
    </>
  )
}

const defaultContacts = [
  ...profile.phones.map(({ icon, label, display, number }) => ({
    icon,
    label,
    text: display,
    href: `tel:${number}`,
  })),
  { icon: 'mail', text: profile.email, href: `mailto:${profile.email}` },
  {
    icon: 'person',
    text: <WebAddress url={profile.profileUrl} />,
    href: profile.profileUrl,
    compact: true,
  },
]

export default function HomeContactDetails({ contacts = defaultContacts }) {
  return (
    <section className="contact-details" aria-label="Contact details">
      <div className="contact-details-panel">
        {contacts.map((contact) => (
          <ContactLink key={contact.href} {...contact} />
        ))}
      </div>
    </section>
  )
}
