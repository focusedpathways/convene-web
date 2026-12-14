import StepTitle from '../components/StepTitle/StepTitle.jsx'
import Turnstile from '../components/Turnstile/Turnstile.jsx'
import { dayLabel, durationLabel, priceLabel, timeLabel } from '../utils/format.js'
import './ScheduleReview.css'

// A last look at the booking before it is confirmed. `onToken` receives the bot check's proof,
// which works once, so a new `checkAttempt` number starts the check again.
export default function ScheduleReview({
  date,
  time,
  service,
  details,
  error,
  onToken,
  checkAttempt,
}) {
  const rows = [
    ['When', `${dayLabel(date)}, ${timeLabel(time.time)}`],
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
      <Turnstile key={checkAttempt} onToken={onToken} />
    </section>
  )
}
