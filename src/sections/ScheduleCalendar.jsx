import Calendar from '../components/Calendar/Calendar.jsx'
import StepTitle from '../components/StepTitle/StepTitle.jsx'
import { hasOpenTimes } from '../data/availability.js'
import './ScheduleCalendar.css'

export default function ScheduleCalendar({ date, onChange }) {
  return (
    <section className="schedule-calendar" aria-labelledby="schedule-title">
      <StepTitle id="schedule-title">Schedule a visit</StepTitle>
      <Calendar value={date} onChange={onChange} isAvailable={hasOpenTimes} />
    </section>
  )
}
