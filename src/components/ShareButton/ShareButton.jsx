import { useState } from 'react'
import { cardLink } from '../../utils/cardLink.js'
import Icon from '../Icon/Icon.jsx'
import './ShareButton.css'

// Opens the device's share sheet. Where there isn't one, copies the link instead.
export default function ShareButton({ label = 'Share card', title }) {
  const [status, setStatus] = useState('')

  async function share() {
    const url = cardLink()
    try {
      if (navigator.share) {
        await navigator.share({ title, url })
      } else {
        await navigator.clipboard.writeText(url)
        setStatus('Link copied')
        setTimeout(() => setStatus(''), 2500)
      }
    } catch (error) {
      // Closing the share sheet is not a failure.
      if (error.name !== 'AbortError') setStatus('Could not share')
    }
  }

  return (
    <button type="button" className="share-button" onClick={share}>
      <Icon name="share" />
      <span aria-live="polite">{status || label}</span>
    </button>
  )
}
