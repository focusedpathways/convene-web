import { Link } from 'react-router'
import { useAuth } from '../../auth/AuthContext.js'
import { useBrand } from '../../brand/BrandContext.js'
import { isBrandSet } from '../../brand/isBrandSet.js'
import BrandLogo from '../BrandLogo/BrandLogo.jsx'
import HeroBackground from '../HeroBackground/HeroBackground.jsx'
import Icon from '../Icon/Icon.jsx'
import ProfilePhoto from '../ProfilePhoto/ProfilePhoto.jsx'
import './CardHero.css'

// The top of every card page. The business owner, once logged in, also gets a small settings
// button on the edge of the photo (the photo is the owner's own, so it reads as "my settings").
export default function CardHero() {
  const auth = useAuth()
  const { brand } = useBrand()

  return (
    <header className="hero">
      <HeroBackground />
      <div className="hero-logo">
        <BrandLogo />
      </div>
      <div className="hero-photo">
        <ProfilePhoto />
        {auth?.token && auth.isOwner && (
          <Link
            className="hero-settings"
            to="/settings"
            aria-label={isBrandSet(brand) ? 'Settings' : 'Settings: set up your business'}
          >
            <Icon name="settings" />
            {!isBrandSet(brand) && <span className="hero-settings-dot" aria-hidden="true" />}
          </Link>
        )}
      </div>
    </header>
  )
}
