import CardHero from '../../components/CardHero/CardHero.jsx'
import CardPage from '../../components/CardPage/CardPage.jsx'
import ScrollHint from '../../components/ScrollHint/ScrollHint.jsx'
import ResetPasswordForm from '../../sections/ResetPasswordForm.jsx'

// The same card as the log in page, with this form in it.
export default function ResetPassword() {
  return (
    <CardPage>
      <CardHero />
      <ResetPasswordForm />
      <ScrollHint />
    </CardPage>
  )
}
