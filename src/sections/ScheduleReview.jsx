import StepTitle from '../components/StepTitle/StepTitle.jsx'
import { timeLabel } from '../data/availability.js'
import { durationLabel, priceLabel } from '../data/services.js'
import './ScheduleReview.css'

// A last look at the booking before it is confirmed.
export default function ScheduleReview({ date, time, service, details, error }) {
  const rows = [
    [
      'When',
      `${date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}, ${timeLabel(time)}`,
    ],
    ['Session', `${service.title} · ${durationLabel(service.minutes)}`],
    ['Cost', service.price === undefined ? 'No charge' : priceLabel(service.price)],
    ['Name', `${details.firstName} ${details.lastName}`.trim()],
    ['Email', details.email],
    ...(details.phone ? [['Phone', details.phone]] : []),
    ...(details.note ? [['Notes', details.note]] : []),
  ]

  return (
    <section className="schedule-review" aria-labelledby="review-title">
      <StepTitle id="review-title">Review</StepTitle>
      <dl className="schedule-review-list">
        {rows.map(([term, value]) => (
          <div key={term} className="schedule-review-row">
            <dt>{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {error && (
        <p className="schedule-review-error" role="alert">
          {error}
        </p>
      )}
    </section>
  )
}
