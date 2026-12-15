import CardHero from '../../components/CardHero/CardHero.jsx'
import CardPage from '../../components/CardPage/CardPage.jsx'
import ScrollHint from '../../components/ScrollHint/ScrollHint.jsx'
import SettingsServices from '../../sections/SettingsServices.jsx'

// Part of the owner's settings, in the same card as every other page.
export default function SettingsServicesPage() {
  return (
    <CardPage>
      <CardHero />
      <SettingsServices />
      <ScrollHint />
    </CardPage>
  )
}
