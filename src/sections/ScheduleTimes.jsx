import { openTimes, timeLabel } from '../data/availability.js'
import './ScheduleTimes.css'

export default function ScheduleTimes({ date, time, onChange }) {
  const times = date ? openTimes(date) : []

  return (
    <section className="schedule-times" aria-label="Choose a time">
      {date ? (
        <>
          <p className="schedule-times-day">
            {date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
          <div className="schedule-times-list">
            {times.map((hour) => (
              <button
                key={hour}
                type="button"
                className={`schedule-time${hour === time ? ' selected' : ''}`}
                aria-pressed={hour === time}
                onClick={() => onChange(hour)}
              >
                {timeLabel(hour)}
              </button>
            ))}
          </div>
        </>
      ) : (
        <p className="schedule-times-hint">Choose a day to see the times available.</p>
      )}
    </section>
  )
}
