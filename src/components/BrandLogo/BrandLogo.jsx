import crest from '../../assets/brand/crest.svg'
import './BrandLogo.css'

// Swap the logo by passing different props. Sizes scale with the surrounding card.
export default function BrandLogo({
  mark = crest,
  eyebrow = 'Institute for',
  name = 'Resilient Leaders',
  parent = 'Focused Pathways',
}) {
  return (
    <div className="brand-logo">
      <img className="brand-logo-mark" src={mark} alt="" />
      <p className="brand-logo-words">
        <span className="brand-logo-eyebrow">{eyebrow}</span>
        <span className="brand-logo-name">
          {name}
          <sup className="brand-logo-symbol">™</sup>
        </span>
        <span className="brand-logo-parent">
          {parent}
          <sup className="brand-logo-symbol">®</sup>
        </span>
      </p>
    </div>
  )
}
