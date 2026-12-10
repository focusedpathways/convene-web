import BrandLogo from '../../../components/BrandLogo/BrandLogo.jsx'
import HeroBackground from '../../../components/HeroBackground/HeroBackground.jsx'
import ProfilePhoto from '../../../components/ProfilePhoto/ProfilePhoto.jsx'
import './Hero.css'

export default function Hero() {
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
