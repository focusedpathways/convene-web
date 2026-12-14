import CardHero from '../../components/CardHero/CardHero.jsx'
import CardPage from '../../components/CardPage/CardPage.jsx'
import HomeActions from '../../sections/HomeActions.jsx'
import HomeContactDetails from '../../sections/HomeContactDetails.jsx'
import HomeIntroduction from '../../sections/HomeIntroduction.jsx'
import './Home.css'

export default function Home() {
  return (
    <CardPage>
      <CardHero />
      <HomeIntroduction />
      <HomeContactDetails />
      <HomeActions />
    </CardPage>
  )
}
