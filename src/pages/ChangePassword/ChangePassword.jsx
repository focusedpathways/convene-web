import CardHero from '../../components/CardHero/CardHero.jsx'
import CardPage from '../../components/CardPage/CardPage.jsx'
import ScrollHint from '../../components/ScrollHint/ScrollHint.jsx'
import ChangePasswordForm from '../../sections/ChangePasswordForm.jsx'

// The same card as the home and scheduling pages, with the choose-a-password form in it.
export default function ChangePassword() {
  return (
    <CardPage>
      <CardHero />
      <ChangePasswordForm />
      <ScrollHint />
    </CardPage>
  )
}
