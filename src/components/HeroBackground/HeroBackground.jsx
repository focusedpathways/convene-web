import { useBrand } from '../../brand/BrandContext.js'
import './HeroBackground.css'

// The photo band with the orange curve. The photo is the business's own; without one the band
// is its colour.
export default function HeroBackground() {
  const { brand } = useBrand()

  return (
    <div className={`hero-background${brand.hero ? '' : ' plain'}`} aria-hidden="true">
      {brand.hero && <img className="hero-background-image" src={brand.hero} alt="" />}
      <div className="hero-background-shade" />
      <svg className="hero-background-curve" viewBox="0 -0.5 100 7" preserveAspectRatio="none">
        <path className="hero-background-fill" d="M0 0 Q50 12 100 0 V6.5 H0 Z" />
        <path className="hero-background-line" d="M0 0 Q50 12 100 0" />
      </svg>
    </div>
  )
}
