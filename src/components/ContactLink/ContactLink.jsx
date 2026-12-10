import Icon from '../Icon/Icon.jsx'
import './ContactLink.css'

// One contact line: an icon, an optional label ("Direct") and a tappable value.
export default function ContactLink({ icon, label, text, href, compact }) {
  return (
    <p className={compact ? 'contact-link compact' : 'contact-link'}>
      <Icon name={icon} />
      {label && <span className="contact-link-label">{label}</span>}
      <a className={label ? 'contact-link-value' : 'contact-link-value wide'} href={href}>
        {text}
      </a>
    </p>
  )
}
