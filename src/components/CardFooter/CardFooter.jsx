import ShareButton from '../ShareButton/ShareButton.jsx'
import { fullName } from '../../data/profile.js'
import './CardFooter.css'

export default function CardFooter({ copyright = '© 2027 by Focused Pathways®' }) {
  return (
    <footer className="footer">
      <p>{copyright}</p>
      <ShareButton title={fullName} />
    </footer>
  )
}
