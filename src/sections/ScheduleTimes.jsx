import { dateKey, dayLabel, timeLabel, zoneLabel } from '../utils/format.js'
import './ScheduleTimes.css'

// The open times on the chosen day. `status` is the loading state of the schedule data.
export default function ScheduleTimes({ status, error, availability, date, time, onChange }) {
  const times = date ? (availability?.days[dateKey(date)] ?? []) : []

  return (
    <section className="schedule-times" aria-label="Choose a time">
      {status === 'loading' && <p className="schedule-times-hint">Loading the available times…</p>}
      {status === 'failed' && (
        <p className="schedule-times-hint" role="alert">
          {error}
        </p>
      )}
      {status === 'ready' && !date && (
        <p className="schedule-times-hint">
          {Object.keys(availability.days).length
            ? 'Choose a day to see the times available.'
            : 'There are no times open right now. Please check back soon.'}
        </p>
      )}
      {status === 'ready' && date && (
        <>
          <p className="schedule-times-day">
            {dayLabel(date)} · {zoneLabel(availability.timeZone, date)}
          </p>
          <div className="schedule-times-list">
            {times.map(({ time: start }) => (
              <button
                key={start}
                type="button"
                className={`schedule-time${start === time?.time ? ' selected' : ''}`}
                aria-pressed={start === time?.time}
                onClick={() => onChange(times.find((slot) => slot.time === start))}
              >
                {timeLabel(start)}
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  )
}
