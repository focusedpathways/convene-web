import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router'
import { fetchAppointments } from '../api/appointments.js'
import { useAuth } from '../auth/AuthContext.js'
import './AppointmentsList.css'

// "Wednesday, December 16 at 9:00 AM EST", on the professional's clock.
const when = (iso, timeZone) =>
  new Date(iso).toLocaleString('en-US', {
    timeZone,
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  })

function Group({ title, items, timeZone, video = false, owner = false }) {
  if (items.length === 0) return null
  return (
    <section className="appointments-group" aria-label={title}>
      <h2 className="appointments-heading">{title}</h2>
      <ul className="appointments-items">
        {items.map((item) => (
          <li key={item.id} className="appointment">
            <span className="appointment-service">{item.service}</span>
            <span className="appointment-when">{when(item.starts_at, timeZone)}</span>
            {owner && item.client && (
              <span className="appointment-client">
                {item.client.name || item.client.email}
                <br />
                {item.client.email}
                {item.client.phone && ` · ${item.client.phone}`}
              </span>
            )}
            {owner && item.note && <span className="appointment-note">“{item.note}”</span>}
            {video && item.video_url && (
              <a
                className="appointment-video"
                href={item.video_url}
                target="_blank"
                rel="noreferrer"
              >
                Join video meeting
              </a>
            )}
            {item.status === 'reschedule' && (
              <span className="appointment-status">
                Paid: we will email you to choose a new time
              </span>
            )}
            {item.status === 'cancelled' && <span className="appointment-status">Cancelled</span>}
          </li>
        ))}
      </ul>
    </section>
  )
}

// The logged-in person's appointments, split into coming up and earlier.
export default function AppointmentsList() {
  const { token } = useAuth()
  const [state, setState] = useState({ status: 'loading' })

  useEffect(() => {
    if (!token) return
    let current = true
    fetchAppointments(token)
      .then((data) => current && setState({ status: 'ready', loadedAt: Date.now(), ...data }))
      .catch((error) => current && setState({ status: 'failed', error: error.message }))
    return () => {
      current = false
    }
  }, [token])

  // The token lives in memory only, so a refresh means logging in again.
  if (!token) return <Navigate to="/login" replace />

  // "Now" is when the list was loaded, so the split does not shift as the page redraws.
  const upcoming = (state.appointments ?? []).filter((a) => new Date(a.ends_at) > state.loadedAt)
  const earlier = (state.appointments ?? [])
    .filter((a) => new Date(a.ends_at) <= state.loadedAt)
    .reverse() // Most recent first.

  return (
    <div className="appointments">
      <h1 className="appointments-title">
        {state.isOwner ? 'All appointments' : 'Your appointments'}
      </h1>
      {state.status === 'loading' && <p>Loading…</p>}
      {state.status === 'failed' && <p role="alert">{state.error}</p>}
      {state.status === 'ready' && state.appointments.length === 0 && (
        <p>
          {state.isOwner ? 'There are no appointments yet.' : 'You have no appointments yet.'}{' '}
          <Link className="appointments-link" to="/schedule">
            Schedule a visit
          </Link>
          .
        </p>
      )}
      {state.status === 'ready' && (
        <>
          <Group
            title="Coming up"
            items={upcoming}
            timeZone={state.timeZone}
            video
            owner={state.isOwner}
          />
          <Group title="Earlier" items={earlier} timeZone={state.timeZone} owner={state.isOwner} />
        </>
      )}
    </div>
  )
}
