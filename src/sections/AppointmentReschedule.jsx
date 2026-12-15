import { useState } from 'react'
import { rescheduleAppointment } from '../api/appointments.js'
import ActionLink from '../components/ActionLink/ActionLink.jsx'
import { useScheduleData } from '../hooks/useScheduleData.js'
import { dateKey, dayLabel, timeLabel } from '../utils/format.js'
import ScheduleCalendar from './ScheduleCalendar.jsx'
import ScheduleTimes from './ScheduleTimes.jsx'
import './AppointmentsList.css'

// Choosing a new time for an appointment, in the same card: the scheduling calendar and times
// (only times with room for this appointment's length), with Back on the left and the one
// primary action, Confirm, on the right. `onDone` runs once the new time is saved.
export default function AppointmentReschedule({ appointment, token, onBack, onDone }) {
  const data = useScheduleData()
  const [date, setDate] = useState()
  const [time, setTime] = useState()
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  const minutes = (new Date(appointment.ends_at) - new Date(appointment.starts_at)) / 60_000
  // Only the open times that have room for this appointment's length.
  const availability = data.availability && {
    ...data.availability,
    days: Object.fromEntries(
      Object.entries(data.availability.days)
        .map(([day, times]) => [day, times.filter((slot) => slot.freeMinutes >= minutes)])
        .filter(([, times]) => times.length > 0),
    ),
  }

  async function confirm() {
    setSending(true)
    setError('')
    try {
      await rescheduleAppointment(token, appointment.id, { date: dateKey(date), time: time.time })
      await onDone()
    } catch (failure) {
      setError(failure.message)
      setTime(undefined)
      data.reload() // The open times may have changed.
      setSending(false)
    }
  }

  return (
    <div className="appointments">
      <div className="appointments-reschedule">
        <ScheduleCalendar
          availability={availability}
          date={date}
          title={`New time for ${appointment.service}`}
          onChange={(next) => {
            setDate(next)
            setTime(undefined)
          }}
        />
        <ScheduleTimes
          status={data.status}
          error={data.error}
          availability={availability}
          date={date}
          time={time}
          onChange={setTime}
        />
        {time && (
          <p className="appointments-note">
            Move to {dayLabel(date)} at {timeLabel(time.time)}?
          </p>
        )}
        {error && (
          <p className="appointments-note" role="alert">
            {error}
          </p>
        )}
      </div>
      <nav className="appointments-actions" aria-label="Actions">
        <ActionLink variant="text" onClick={onBack}>
          Back
        </ActionLink>
        <ActionLink disabled={!time || sending} onClick={confirm}>
          {sending ? 'Moving…' : 'Confirm new time'}
        </ActionLink>
      </nav>
    </div>
  )
}
