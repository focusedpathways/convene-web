import CardHero from '../../components/CardHero/CardHero.jsx'
import CardPage from '../../components/CardPage/CardPage.jsx'
import ScrollHint from '../../components/ScrollHint/ScrollHint.jsx'
import LoginForm from '../../sections/LoginForm.jsx'

// The same card as the home and scheduling pages, with the log in form in place of their content.
export default function Login() {
  return (
    <CardPage>
      <CardHero />
      <LoginForm />
      <ScrollHint />
    </CardPage>
  )
}
