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

// Short names are set larger and long ones smaller, so the name always fits in about two or three
// lines beside the crest and stays clear of the photo. [longest name in letters, size in cqw]
const SIZES = [
  [16, 6.4],
  [30, 5.4],
  [44, 4.8],
  [Infinity, 4.3],
]

const nameSize = (name) => {
  const letters = name.replace(/[™®]/g, '').trim().length
  return SIZES.find(([longest]) => letters <= longest)[1]
}

// The business's logo and name. The look is fixed: the name is always set in capitals at one
// size and wraps to fit beside the logo, whatever the business types. Sizes scale with the card.
export default function BrandLogo() {
  const { brand } = useBrand()

  return (
    <div className="brand-logo">
      {brand.logo && <img className="brand-logo-mark" src={brand.logo} alt="" />}
      <p className="brand-logo-words">
        <span className="brand-logo-name" style={{ fontSize: `${nameSize(brand.name)}cqw` }}>
          <Words text={brand.name} />
        </span>
      </p>
    </div>
  )
}
