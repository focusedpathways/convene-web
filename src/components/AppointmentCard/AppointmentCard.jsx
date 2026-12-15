import { chipLabel } from '../../utils/appointmentStatus.js'
import { dateBlock, timeRange } from '../../utils/format.js'
import './AppointmentCard.css'

// One appointment in the list, kept minimal: date, what and when. Choosing it opens the details.
// A normal booking needs no label; only a state that wants attention gets one.
export default function AppointmentCard({ appointment, timeZone, onOpen }) {
  const { month, day, weekday } = dateBlock(appointment.starts_at, timeZone)
  const label = chipLabel(appointment)

  return (
    <li className="appointment-item">
      <button
        type="button"
        className={`appointment-card ${appointment.status}`}
        onClick={() => onOpen(appointment.id)}
        aria-label={`${appointment.service}, ${timeRange(appointment.starts_at, appointment.ends_at, timeZone)}. Show details`}
      >
        <time className="appointment-date" dateTime={appointment.starts_at}>
          <span className="appointment-date-month">{month}</span>
          <span className="appointment-date-day">{day}</span>
          <span className="appointment-date-weekday">{weekday}</span>
        </time>
        <span className="appointment-body">
          <span className="appointment-title">{appointment.service}</span>
          <span className="appointment-time">
            {timeRange(appointment.starts_at, appointment.ends_at, timeZone)}
          </span>
          {label && (
            <span
              className={`appointment-chip ${appointment.can_close ? 'reschedule' : appointment.status}`}
            >
              {label}
            </span>
          )}
        </span>
        <span className="appointment-chevron" aria-hidden="true">
          ›
        </span>
      </button>
    </li>
  )
}
