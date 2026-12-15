import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { logout } from '../api/auth.js'
import { cancelAppointment, fetchAppointments, recordOutcome } from '../api/appointments.js'
import { useAuth } from '../auth/AuthContext.js'
import ActionLink from '../components/ActionLink/ActionLink.jsx'
import AppointmentCard from '../components/AppointmentCard/AppointmentCard.jsx'
import AppointmentReschedule from './AppointmentReschedule.jsx'
import AppointmentDetail from '../components/AppointmentDetail/AppointmentDetail.jsx'
import { OUTCOMES, primaryOutcome } from '../utils/appointmentStatus.js'
import StepTitle from '../components/StepTitle/StepTitle.jsx'
import { zoneLabel } from '../utils/format.js'
import './AppointmentsList.css'

// How often the page checks whether an appointment has finished, in milliseconds.
const TICK = 60_000

// The meeting link is a full address; inside the app only its path is needed. Opening it in this
// tab (not a new one) keeps the login, and its Back button returns to the appointments.
const meetingPath = (link) => new URL(link).pathname

// The card is a queue: only the next few upcoming appointments show (few enough that the card needs no scrolling). Later ones wait their turn.
const QUEUE = 3

// The logged-in person's next few appointments: their own, or for the business owner everyone's
// with the client's details. Only the next QUEUE show; earlier ones are not shown at all.
export default function AppointmentsList() {
  const { token, signOut } = useAuth()
  const navigate = useNavigate()
  const [state, setState] = useState({ status: 'loading' })
  const [openId, setOpenId] = useState(null) // The appointment filling the card, if any.
  const [moving, setMoving] = useState(false) // Choosing a new time for the open appointment.
  const [actionError, setActionError] = useState('')
  const root = useRef(null)

  // Opening or closing an appointment starts the card from its top, like a new page.
  function show(id) {
    setOpenId(id)
    setMoving(false)
    setActionError('')
    root.current?.parentElement?.scrollTo?.({ top: 0 })
  }

  useEffect(() => {
    if (!token) return
    let current = true
    fetchAppointments(token)
      .then((data) => current && setState({ status: 'ready', now: Date.now(), ...data }))
      .catch((error) => current && setState({ status: 'failed', error: error.message }))
    return () => {
      current = false
    }
  }, [token])

  // The page keeps its own clock: as an appointment finishes it drops off the list, and the
  // next one in the queue takes its place, without a refresh.
  useEffect(() => {
    if (state.status !== 'ready') return
    const timer = setInterval(() => setState((s) => ({ ...s, now: Date.now() })), TICK)
    return () => clearInterval(timer)
  }, [state.status])

  // The token lives in memory only, so a refresh means logging in again.
  if (!token) return <Navigate to="/login" replace />

  // After a change succeeds, show the appointment's new state and return to the list.
  async function change(id, request) {
    const status = await request
    setState((s) => ({
      ...s,
      appointments: s.appointments.map((a) =>
        a.id === id ? { ...a, status, can_change: false, can_close: false, video_url: null } : a,
      ),
    }))
    show(null)
  }

  // Reloads the list, for after an appointment moved: its time, link and place in the queue changed.
  async function reload() {
    const data = await fetchAppointments(token)
    setState({ status: 'ready', now: Date.now(), ...data })
    show(null)
  }

  // Settling a visit is the detail view's main action, so it lives down in the bottom row;
  // failures are shown in the detail view.
  async function settle(outcome) {
    setActionError('')
    try {
      await change(open.id, recordOutcome(token, open.id, outcome))
    } catch (problem) {
      setActionError(problem.message)
    }
  }

  async function handleSignOut() {
    await logout(token)
    signOut()
    navigate('/login')
  }

  const { status, timeZone, isOwner, now } = state
  const all = state.appointments ?? []
  // A cancelled appointment leaves the queue at once (the database keeps it) and the next takes
  // its place.
  const upcoming = all.filter((a) => a.status !== 'cancelled' && new Date(a.ends_at) > now)
  // A paid booking that lost its time needs the owner whenever its original time was, so for
  // the owner those stay in the list, first, until dealt with.
  const waiting = isOwner ? all.filter((a) => a.status === 'reschedule' || a.can_close) : []
  const list = [...waiting, ...upcoming.filter((a) => !waiting.includes(a))]
  const shown = list.slice(0, QUEUE)
  const queued = list.length > QUEUE
  const open = openId && all.find((a) => a.id === openId)

  if (open && moving) {
    return (
      <AppointmentReschedule
        appointment={open}
        token={token}
        onBack={() => setMoving(false)}
        onDone={reload}
      />
    )
  }

  return (
    <div className="appointments" ref={root}>
      <div className="appointments-body">
        {!open && (
          <>
            <StepTitle as="h1" id="appointments-title">
              {isOwner ? 'All appointments' : 'Your appointments'}
            </StepTitle>
            {status === 'ready' && (
              <p className="appointments-zone">All times in {zoneLabel(timeZone, now)}</p>
            )}
          </>
        )}
        {status === 'loading' && <p className="appointments-note">Loading…</p>}
        {status === 'failed' && (
          <p className="appointments-note" role="alert">
            {state.error}
          </p>
        )}

        {status === 'ready' && open && (
          <AppointmentDetail
            appointment={open}
            timeZone={timeZone}
            now={now}
            owner={isOwner}
            error={actionError}
            onReschedule={() => setMoving(true)}
            onCancel={() => change(open.id, cancelAppointment(token, open.id))}
            onOutcome={(outcome) => change(open.id, recordOutcome(token, open.id, outcome))}
          />
        )}

        {status === 'ready' && !open && shown.length === 0 && (
          <p className="appointments-note">No upcoming appointments.</p>
        )}
        {status === 'ready' && !open && shown.length > 0 && (
          <ul className="appointments-items">
            {shown.map((item) => (
              <AppointmentCard key={item.id} appointment={item} timeZone={timeZone} onOpen={show} />
            ))}
          </ul>
        )}
        {status === 'ready' && !open && queued && (
          <p className="appointments-queue">
            Showing the next {QUEUE} of {list.length} appointments.
          </p>
        )}
      </div>

      <nav className="appointments-actions" aria-label="Actions">
        {open ? (
          <ActionLink variant="text" onClick={() => show(null)}>
            Back
          </ActionLink>
        ) : (
          <div className="appointments-account">
            <ActionLink variant="text" to="/account">
              Your account
            </ActionLink>
            <ActionLink variant="text" onClick={handleSignOut}>
              Sign out
            </ActionLink>
          </div>
        )}
        {open?.can_close ? (
          <ActionLink onClick={() => settle(primaryOutcome(open))}>
            {open.status === 'booked' ? OUTCOMES.completed : 'Looks right'}
          </ActionLink>
        ) : open?.status === 'booked' ? (
          open.video_url ? (
            <ActionLink to={meetingPath(open.video_url)}>Join video meeting</ActionLink>
          ) : (
            <ActionLink disabled>Join video meeting</ActionLink>
          )
        ) : (
          <ActionLink to="/schedule">Schedule a visit</ActionLink>
        )}
      </nav>
    </div>
  )
}
