import ServiceOption from '../components/ServiceOption/ServiceOption.jsx'
import StepTitle from '../components/StepTitle/StepTitle.jsx'
import { timeLabel } from '../data/availability.js'
import { services } from '../data/services.js'
import './ScheduleServices.css'

export default function ScheduleServices({ date, time, service, onChange }) {
  return (
    <section className="schedule-services" aria-labelledby="services-title">
      <StepTitle id="services-title">Choose a session</StepTitle>
      <p className="schedule-services-when">
        {date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} ·{' '}
        {timeLabel(time)}
      </p>
      <div className="schedule-services-list">
        {services.map((option) => (
          <ServiceOption
            key={option.id}
            service={option}
            selected={option.id === service?.id}
            onSelect={onChange}
          />
        ))}
      </div>
    </section>
  )
}
