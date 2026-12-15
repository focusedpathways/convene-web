import CardHero from '../../components/CardHero/CardHero.jsx'
import CardPage from '../../components/CardPage/CardPage.jsx'
import ScrollHint from '../../components/ScrollHint/ScrollHint.jsx'
import SettingsContact from '../../sections/SettingsContact.jsx'

// Part of the owner's settings, in the same card as every other page.
export default function SettingsContactPage() {
  return (
    <CardPage>
      <CardHero />
      <SettingsContact />
      <ScrollHint />
    </CardPage>
  )
}
