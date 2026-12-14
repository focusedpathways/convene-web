import Calendar from '../components/Calendar/Calendar.jsx'
import { hasOpenTimes } from '../data/availability.js'
import './ScheduleCalendar.css'

export default function ScheduleCalendar({ date, onChange }) {
  return (
    <section className="schedule-calendar" aria-labelledby="schedule-title">
      <p id="schedule-title" className="schedule-title">
        Schedule a visit
      </p>
      <Calendar value={date} onChange={onChange} isAvailable={hasOpenTimes} />
    </section>
  )
}
