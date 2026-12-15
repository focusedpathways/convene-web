import { useProfile } from '../../profile/ProfileContext.js'
import ShareButton from '../ShareButton/ShareButton.jsx'
import './CardFooter.css'

// The product's own copyright. It is fixed in the code on purpose: a business cannot edit or
// remove it (no setting, no field), whatever brand it sets.
export const COPYRIGHT = '© 2027 by Focused Pathways®'

export default function CardFooter() {
  const { fullName } = useProfile()
  return (
    <footer className="footer">
      <p>{COPYRIGHT}</p>
      <ShareButton title={fullName} />
    </footer>
  )
}
