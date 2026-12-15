import { useState } from 'react'
import ActionLink from '../ActionLink/ActionLink.jsx'
import { useProfile } from '../../profile/ProfileContext.js'
import { OUTCOMES, STATUS, primaryOutcome, statusLine } from '../../utils/appointmentStatus.js'
import { calendarFile } from '../../utils/calendarFile.js'
import { dateBlock, timeRange, zoneLabel } from '../../utils/format.js'
import '../AppointmentCard/AppointmentCard.css'
import './AppointmentDetail.css'

// Everything about one appointment, filling the card in place of the list: when, who, what they
// filled in to book it, and the things to do with it. The main action (Join, or Mark completed)
// and Back are in the card's bottom row, which the page draws.
//   `owner`         is the viewer the business owner (for the calendar file's title)
//   `now`           the page's clock, for the status line
//   `error`         a message from an action the page runs
//   `onReschedule`  opens the new-time picker
//   `onCancel`, `onOutcome`  each return a promise that rejects with a message; the page moves
//                   on when they succeed
export default function AppointmentDetail({
  appointment,
  timeZone,
  now,
  owner,
  error: pageError,
  onReschedule,
  onCancel,
  onOutcome,
}) {
  const { fullName } = useProfile()
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function run(action) {
    setBusy(true)
    setError('')
    try {
      await action()
    } catch (problem) {
      setError(problem.message)
      setBusy(false)
    }
  }

  const { month, day, weekday } = dateBlock(appointment.starts_at, timeZone)
  const { client, note, video_url: video } = appointment
  const live = appointment.status === 'booked'

  const minutes = (new Date(appointment.ends_at) - new Date(appointment.starts_at)) / 60_000
  const withWhom = owner ? client?.name || client?.email : fullName
  const file = calendarFile({
    id: appointment.id,
    title: `${appointment.service} with ${withWhom}`,
    start: appointment.starts_at,
    minutes,
    location: video ?? '',
    description: video ? `Join the video meeting: ${video}` : '',
  })

  return (
    <article className="appointment-detail" aria-label={appointment.service}>
      <div className={`appointment-detail-head appointment-card ${appointment.status}`}>
        <time className="appointment-date" dateTime={appointment.starts_at}>
          <span className="appointment-date-month">{month}</span>
          <span className="appointment-date-day">{day}</span>
          <span className="appointment-date-weekday">{weekday}</span>
        </time>
        <div className="appointment-body">
          <h2 className="appointment-title">{appointment.service}</h2>
          <p className="appointment-time">
            {timeRange(appointment.starts_at, appointment.ends_at, timeZone)}{' '}
            {zoneLabel(timeZone, new Date(appointment.starts_at))}
          </p>
          {appointment.status !== 'booked' && (
            <p className={`appointment-chip ${appointment.status}`}>{STATUS[appointment.status]}</p>
          )}
        </div>
      </div>

      <p className="appointment-statusline" role="status">
        {statusLine(appointment, now)}
      </p>

      {client && (
        <div className="appointment-client">
          <p className="appointment-client-name">{client.name || client.email}</p>
          <p>
            <a href={`mailto:${client.email}`}>{client.email}</a>
            {client.phone && (
              <>
                {' · '}
                <a href={`tel:${client.phone.replace(/[^\d+]/g, '')}`}>{client.phone}</a>
              </>
            )}
          </p>
          {note && <p className="appointment-note">“{note}”</p>}
        </div>
      )}

      {(live || appointment.can_close) && (
        <div className="appointment-actions">
          {live && (
            <ActionLink
              variant="text"
              href={`data:text/calendar;charset=utf-8,${encodeURIComponent(file)}`}
              download={`${appointment.service.replaceAll(' ', '-')}.ics`}
            >
              Add to calendar
            </ActionLink>
          )}
          {appointment.can_change && !confirming && (
            <ActionLink variant="text" onClick={onReschedule}>
              Reschedule
            </ActionLink>
          )}
          {appointment.can_change && !confirming && (
            <ActionLink variant="text" onClick={() => setConfirming(true)}>
              Cancel appointment
            </ActionLink>
          )}
          {appointment.can_close &&
            Object.entries(OUTCOMES)
              // The main choice is the button in the bottom row; the rest are links here.
              .filter(([outcome]) => outcome !== primaryOutcome(appointment))
              .map(([outcome, label]) => (
                <ActionLink
                  key={outcome}
                  variant="text"
                  onClick={() => run(() => onOutcome(outcome))}
                >
                  {label}
                </ActionLink>
              ))}
        </div>
      )}

      {(error || pageError) && (
        <p className="appointment-error" role="alert">
          {error || pageError}
        </p>
      )}

      {live && !video && (
        <p className="appointment-fine">The video link is not ready yet. Check back soon.</p>
      )}
      {live && !appointment.can_change && !owner && new Date(appointment.starts_at) > now && (
        <p className="appointment-fine">It is too close to the start to cancel online.</p>
      )}
      {confirming && (
        <div className="appointment-confirm" role="group" aria-label="Confirm cancelling">
          <p>
            Cancel this appointment?
            {appointment.price_cents ? ' Payments are not refunded.' : ''}
          </p>
          <div className="appointment-actions">
            <ActionLink variant="primary" onClick={() => run(onCancel)}>
              {busy ? 'Cancelling…' : 'Yes, cancel it'}
            </ActionLink>
            <ActionLink variant="text" onClick={() => setConfirming(false)}>
              Keep it
            </ActionLink>
          </div>
        </div>
      )}
    </article>
  )
}
