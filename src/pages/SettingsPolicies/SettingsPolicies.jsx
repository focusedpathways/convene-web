import CardHero from '../../components/CardHero/CardHero.jsx'
import CardPage from '../../components/CardPage/CardPage.jsx'
import ScrollHint from '../../components/ScrollHint/ScrollHint.jsx'
import SettingsPolicies from '../../sections/SettingsPolicies.jsx'

// Part of the owner's settings, in the same card as every other page.
export default function SettingsPoliciesPage() {
  return (
    <CardPage>
      <CardHero />
      <SettingsPolicies />
      <ScrollHint />
    </CardPage>
  )
}
