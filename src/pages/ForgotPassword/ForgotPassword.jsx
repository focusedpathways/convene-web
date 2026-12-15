import CardHero from '../../components/CardHero/CardHero.jsx'
import CardPage from '../../components/CardPage/CardPage.jsx'
import ScrollHint from '../../components/ScrollHint/ScrollHint.jsx'
import ForgotPasswordForm from '../../sections/ForgotPasswordForm.jsx'

// The same card as the log in page, with this form in it.
export default function ForgotPassword() {
  return (
    <CardPage>
      <CardHero />
      <ForgotPasswordForm />
      <ScrollHint />
    </CardPage>
  )
}
