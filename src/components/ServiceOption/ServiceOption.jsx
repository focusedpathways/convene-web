import { durationLabel, priceLabel } from '../../utils/format.js'
import './ServiceOption.css'

// One choice in a list of services: title, short description, length and (if any) cost.
// `unavailable` is a short reason it cannot be chosen right now, which also turns it off.
export default function ServiceOption({ service, selected, unavailable, onSelect }) {
  return (
    <button
      type="button"
      className={`service-option${selected ? ' selected' : ''}`}
      aria-pressed={selected}
      disabled={Boolean(unavailable)}
      onClick={() => onSelect(service)}
    >
      <span className="service-option-title">{service.title}</span>
      <span className="service-option-description">{service.description}</span>
      <span className="service-option-meta">
        {durationLabel(service.minutes)}
        {service.price !== undefined && ` · ${priceLabel(service.price)}`}
        {unavailable && <span className="service-option-reason"> · {unavailable}</span>}
      </span>
    </button>
  )
}
