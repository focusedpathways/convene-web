import ActionLink from '../components/ActionLink/ActionLink.jsx'
import { profile } from '../data/profile.js'
import { contactFile } from '../utils/contactFile.js'
import './HomeActions.css'

// TODO: replace '#' once booking is built.
export default function HomeActions({ person = profile, scheduleUrl = '#' }) {
  const contactUrl = `data:text/vcard;charset=utf-8,${encodeURIComponent(contactFile(person))}`

  return (
    <nav className="actions" aria-label="Actions">
      <ActionLink href={scheduleUrl}>Schedule a visit</ActionLink>
      <div className="actions-row">
        <ActionLink
          variant="outline"
          href={contactUrl}
          download={`${person.firstName}-${person.lastName}.vcf`}
        >
          Save to contacts
        </ActionLink>
        <ActionLink variant="text" to="/login">
          Join call / Log in
        </ActionLink>
      </div>
    </nav>
  )
}
