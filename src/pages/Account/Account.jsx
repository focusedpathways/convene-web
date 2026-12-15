import CardHero from '../../components/CardHero/CardHero.jsx'
import CardPage from '../../components/CardPage/CardPage.jsx'
import ScrollHint from '../../components/ScrollHint/ScrollHint.jsx'
import AccountForm from '../../sections/AccountForm.jsx'

// The same card as the other pages, with the person's own details in it.
export default function Account() {
  return (
    <CardPage>
      <CardHero />
      <AccountForm />
      <ScrollHint />
    </CardPage>
  )
}
