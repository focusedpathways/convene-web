import { useBrand } from '../../brand/BrandContext.js'
import './BrandLogo.css'

// A trailing ™ or ® is set small and raised, as it is on the printed card.
function Words({ text }) {
  const [, words, mark] = text.match(/^(.*?)\s*([™®])?$/)
  return (
    <>
      {words}
      {mark && <sup className="brand-logo-symbol">{mark}</sup>}
    </>
  )
}

// The business's logo and name. Sizes scale with the surrounding card.
export default function BrandLogo() {
  const { brand } = useBrand()

  return (
    <div className="brand-logo">
      {brand.logo && <img className="brand-logo-mark" src={brand.logo} alt="" />}
      <p className="brand-logo-words">
        {brand.eyebrow && (
          <span className="brand-logo-eyebrow">
            <Words text={brand.eyebrow} />
          </span>
        )}
        <span className="brand-logo-name">
          <Words text={brand.name} />
        </span>
        {brand.tagline && (
          <span className="brand-logo-parent">
            <Words text={brand.tagline} />
          </span>
        )}
      </p>
    </div>
  )
}
