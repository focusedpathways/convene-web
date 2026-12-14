import { durationLabel, priceLabel } from '../../data/services.js'
import './ServiceOption.css'

// One choice in a list of services: title, short description, length and (if any) cost.
export default function ServiceOption({ service, selected, onSelect }) {
  return (
    <button
      type="button"
      className={`service-option${selected ? ' selected' : ''}`}
      aria-pressed={selected}
      onClick={() => onSelect(service)}
    >
      <span className="service-option-title">{service.title}</span>
      <span className="service-option-description">{service.description}</span>
      <span className="service-option-meta">
        {durationLabel(service.minutes)}
        {service.price !== undefined && ` · ${priceLabel(service.price)}`}
      </span>
    </button>
  )
}
