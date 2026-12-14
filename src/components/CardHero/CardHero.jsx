import BrandLogo from '../BrandLogo/BrandLogo.jsx'
import HeroBackground from '../HeroBackground/HeroBackground.jsx'
import ProfilePhoto from '../ProfilePhoto/ProfilePhoto.jsx'
import './CardHero.css'

export default function CardHero() {
  return (
    <header className="hero">
      <HeroBackground />
      <div className="hero-logo">
        <BrandLogo />
      </div>
      <div className="hero-photo">
        <ProfilePhoto />
      </div>
    </header>
  )
}
