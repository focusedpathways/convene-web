import ServiceOption from '../components/ServiceOption/ServiceOption.jsx'
import StepTitle from '../components/StepTitle/StepTitle.jsx'
import { dayLabel, timeLabel } from '../utils/format.js'
import './ScheduleServices.css'

// `time` is the chosen slot, { time, freeMinutes }: a session longer than the room left at that
// time is switched off, so nobody can book into a gap that is too short.
export default function ScheduleServices({ services, date, time, service, onChange }) {
  return (
    <section className="schedule-services" aria-labelledby="services-title">
      <StepTitle id="services-title">Choose a session</StepTitle>
      <p className="schedule-services-when">
        {dayLabel(date)} · {timeLabel(time.time)}
      </p>
      <div className="schedule-services-list">
        {services.map((option) => (
          <ServiceOption
            key={option.id}
            service={option}
            selected={option.id === service?.id}
            unavailable={option.minutes > time.freeMinutes && 'Too long for this time'}
            onSelect={onChange}
          />
        ))}
      </div>
    </section>
  )
}
