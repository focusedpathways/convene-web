import { useBrand } from '../../brand/BrandContext.js'
import './BrandLogo.css'

// Every ™ or ® is set small and raised, as it is on the printed card, wherever it falls.
function Words({ text }) {
  return text.split(/([™®])/).map((part, index) =>
    /^[™®]$/.test(part) ? (
      <sup className="brand-logo-symbol" key={index}>
        {part}
      </sup>
    ) : (
      part
    ),
  )
}

// The business's logo and name. The look is fixed: the name is always set in capitals at one
// size and wraps to fit beside the logo, whatever the business types. Sizes scale with the card.
export default function BrandLogo() {
  const { brand } = useBrand()

  return (
    <div className="brand-logo">
      {brand.logo && <img className="brand-logo-mark" src={brand.logo} alt="" />}
      <p className="brand-logo-words">
        <span className="brand-logo-name">
          <Words text={brand.name} />
        </span>
      </p>
    </div>
  )
}
