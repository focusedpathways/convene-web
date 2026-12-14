import CardFooter from '../CardFooter/CardFooter.jsx'
import './CardPage.css'

// The dark page with the contact card in the middle. Every card view uses this,
// so the card, its shape and its background stay the same from view to view.
export default function CardPage({ children }) {
  return (
    <main className="card-page">
      <div className="card">{children}</div>
      <CardFooter />
    </main>
  )
}
