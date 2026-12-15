import { useEffect, useState } from 'react'
import ActionLink from '../components/ActionLink/ActionLink.jsx'
import { useBrand } from '../brand/BrandContext.js'
import { businessName } from '../brand/businessName.js'
import { useProfile } from '../profile/ProfileContext.js'
import { contactFile } from '../utils/contactFile.js'
import { imageDataUrl } from '../utils/imageDataUrl.js'
import './HomeActions.css'

export default function HomeActions({ person: given }) {
  const { profile } = useProfile()
  const { brand } = useBrand()
  const person = given ?? profile
  const [photo, setPhoto] = useState()

  // Load the photo ahead of time so it is ready when Save to contacts is selected.
  useEffect(() => {
    let current = true
    imageDataUrl(person.photo)
      .then((data) => current && setPhoto(data))
      .catch(() => {}) // The contact still saves, just without a photo.
    return () => {
      current = false
    }
  }, [person.photo])

  const file = contactFile(person, {
    organization: businessName(brand),
    photo,
    links: [
      // The address this card is being viewed at.
      { label: 'Business card', url: window.location.href },
      ...(person.profileUrl ? [{ label: 'Professional Profile', url: person.profileUrl }] : []),
    ],
  })
  const contactUrl = `data:text/vcard;charset=utf-8,${encodeURIComponent(file)}`

  return (
    <nav className="actions" aria-label="Actions">
      <ActionLink to="/schedule">Schedule a visit</ActionLink>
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
