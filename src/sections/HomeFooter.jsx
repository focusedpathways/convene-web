import ShareButton from '../components/ShareButton/ShareButton.jsx'
import { fullName } from '../data/profile.js'
import './HomeFooter.css'

export default function HomeFooter({ copyright = '© 2027 by Focused Pathways®' }) {
  return (
    <footer className="footer">
      <p>{copyright}</p>
      <ShareButton title={fullName} />
    </footer>
  )
}
