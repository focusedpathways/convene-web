import CardHero from '../../components/CardHero/CardHero.jsx'
import CardPage from '../../components/CardPage/CardPage.jsx'
import ScrollHint from '../../components/ScrollHint/ScrollHint.jsx'
import SignupForm from '../../sections/SignupForm.jsx'

// The same card as the home and scheduling pages, with the sign up form in place of their content.
export default function Signup() {
  return (
    <CardPage>
      <CardHero />
      <SignupForm />
      <ScrollHint />
    </CardPage>
  )
}
