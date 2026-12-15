import CardHero from '../../components/CardHero/CardHero.jsx'
import CardPage from '../../components/CardPage/CardPage.jsx'
import ScrollHint from '../../components/ScrollHint/ScrollHint.jsx'
import SettingsMenu from '../../sections/SettingsMenu.jsx'

// Part of the owner's settings, in the same card as every other page.
export default function Settings() {
  return (
    <CardPage>
      <CardHero />
      <SettingsMenu />
      <ScrollHint />
    </CardPage>
  )
}
