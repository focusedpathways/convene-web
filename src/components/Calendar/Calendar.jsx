import { useState } from 'react'
import './Calendar.css'

const weekdays = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
const weekdayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

// A month grid. `isAvailable(date)` says which days can be chosen; `value` is the chosen date.
// `last` is the final day worth showing, so the arrows do not wander on past it.
export default function Calendar({ value, onChange, isAvailable, last, today = new Date() }) {
  const [month, setMonth] = useState(
    new Date((value ?? today).getFullYear(), (value ?? today).getMonth(), 1),
  )

  const year = month.getFullYear()
  const first = month.getDay()
  const days = new Date(year, month.getMonth() + 1, 0).getDate()
  const cells = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]
  const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1)
  const lastMonth = last && new Date(last.getFullYear(), last.getMonth(), 1)

  const move = (by) => setMonth(new Date(year, month.getMonth() + by, 1))

  return (
    <div className="calendar">
      <div className="calendar-header">
        <button
          type="button"
          className="calendar-step"
          aria-label="Previous month"
          disabled={month <= thisMonth}
          onClick={() => move(-1)}
        >
          ‹
        </button>
        <h2 aria-live="polite">
          {month.toLocaleString('en-US', { month: 'long' })} {year}
        </h2>
        <button
          type="button"
          className="calendar-step"
          aria-label="Next month"
          disabled={lastMonth !== undefined && month >= lastMonth}
          onClick={() => move(1)}
        >
          ›
        </button>
      </div>
      <div className="calendar-grid" role="grid" aria-label="Choose a date">
        {weekdays.map((day, i) => (
          <span key={i} className="calendar-weekday" aria-hidden="true">
            {day}
          </span>
        ))}
        {cells.map((day, i) => {
          if (!day) return <span key={i} />
          const date = new Date(year, month.getMonth(), day)
          const open = isAvailable(date)
          const selected = value && date.getTime() === value.getTime()
          return (
            <button
              key={i}
              type="button"
              className={`calendar-day${selected ? ' selected' : ''}`}
              disabled={!open}
              aria-pressed={selected}
              aria-label={`${weekdayNames[date.getDay()]}, ${date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`}
              onClick={() => onChange(date)}
            >
              {day}
            </button>
          )
        })}
      </div>
    </div>
  )
}
