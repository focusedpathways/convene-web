import photo from '../../assets/images/PLACEHOLDER-hero-background.jpg'
import './HeroBackground.css'

// The photo band with the orange curve. Swap the photo with the `image` prop,
// or replace this component to change the whole background.
export default function HeroBackground({ image = photo }) {
  return (
    <div className="hero-background" aria-hidden="true">
      <img className="hero-background-image" src={image} alt="" />
      <div className="hero-background-shade" />
      <svg className="hero-background-curve" viewBox="0 -0.5 100 7" preserveAspectRatio="none">
        <path className="hero-background-fill" d="M0 0 Q50 12 100 0 V6.5 H0 Z" />
        <path className="hero-background-line" d="M0 0 Q50 12 100 0" />
      </svg>
    </div>
  )
}
