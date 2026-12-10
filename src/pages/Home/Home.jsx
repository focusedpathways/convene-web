import HomeActions from '../../sections/HomeActions.jsx'
import HomeContactDetails from '../../sections/HomeContactDetails.jsx'
import HomeFooter from '../../sections/HomeFooter.jsx'
import HomeHero from '../../sections/HomeHero.jsx'
import HomeIntroduction from '../../sections/HomeIntroduction.jsx'
import './Home.css'

export default function Home() {
  return (
    <main className="home">
      <div className="home-card">
        <HomeHero />
        <HomeIntroduction />
        <HomeContactDetails />
        <HomeActions />
      </div>
      <HomeFooter />
    </main>
  )
}
