import Calendar from '../components/Calendar/Calendar.jsx'
import StepTitle from '../components/StepTitle/StepTitle.jsx'
import { dateKey } from '../utils/format.js'
import './ScheduleCalendar.css'

// `availability` is { days: { '2026-12-16': [...] } } from the server; a day with times is open.
export default function ScheduleCalendar({
  availability,
  date,
  onChange,
  title = 'Schedule a visit',
}) {
  const openDays = Object.keys(availability?.days ?? {}).sort()
  const [year, month, day] = (openDays.at(-1) ?? dateKey(new Date())).split('-').map(Number)

  return (
    <section className="schedule-calendar" aria-labelledby="schedule-title">
      <StepTitle id="schedule-title">{title}</StepTitle>
      <Calendar
        value={date}
        onChange={onChange}
        isAvailable={(candidate) => dateKey(candidate) in (availability?.days ?? {})}
        last={new Date(year, month - 1, day)}
      />
    </section>
  )
}
