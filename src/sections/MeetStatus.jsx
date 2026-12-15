import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import ActionLink from '../components/ActionLink/ActionLink.jsx'
import StepTitle from '../components/StepTitle/StepTitle.jsx'
import { fetchMeeting, joinMeeting } from '../api/meeting.js'
import { useAuth } from '../auth/AuthContext.js'
import CardField from '../components/CardField/CardField.jsx'
import './MeetStatus.css'

// The video screen is large, so it is only loaded by people who join a call.
const MeetRoom = lazy(() => import('../components/MeetRoom/MeetRoom.jsx'))

// How often to ask again while the room has not opened yet, in milliseconds.
const RECHECK = 30_000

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

// The inside of the video meeting page: whether the room is open yet, and the way in when it is.
export default function MeetStatus({ room }) {
  const { token } = useAuth()
  const [meeting, setMeeting] = useState({ status: 'loading' })
  const [email, setEmail] = useState('')
  const [joining, setJoining] = useState(false)
  const [authToken, setAuthToken] = useState('')
  const [error, setError] = useState('')

  // Someone logged in is let in as themselves; anyone else proves it with the booking's email,
  // so the call records who actually came.
  async function join(event) {
    event.preventDefault()
    setError('')
    setJoining(true)
    try {
      setAuthToken(await joinMeeting(room, { token, email }))
    } catch (failure) {
      setError(failure.message)
      setJoining(false)
    }
  }

  // Leaving the call returns to this page, ready to join again.
  const left = useCallback(() => {
    setAuthToken('')
    setJoining(false)
  }, [])

  useEffect(() => {
    let current = true
    let timer
    const check = () =>
      fetchMeeting(room)
        .then((found) => {
          if (!current) return
          setMeeting(found ? { status: 'ready', ...found } : { status: 'missing' })
          if (found?.state === 'early') timer = setTimeout(check, RECHECK)
        })
        .catch((error) => current && setMeeting({ status: 'failed', error: error.message }))
    check()
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [room])

  if (authToken) {
    return (
      <Suspense fallback={<p className="meet-note">Opening your video meeting…</p>}>
        <MeetRoom authToken={authToken} onLeave={left} />
      </Suspense>
    )
  }

  return (
    <section className="meet-status" aria-labelledby="meet-title">
      <StepTitle id="meet-title">Video meeting</StepTitle>
      {meeting.status === 'loading' && <p className="meet-note">Checking your meeting…</p>}
      {meeting.status === 'failed' && (
        <p className="meet-note" role="alert">
          {meeting.error}
        </p>
      )}
      {meeting.status === 'missing' && (
        <>
          <p className="meet-headline">We could not find this meeting.</p>
          <p className="meet-note">
            Check that you opened the whole link from your booking email, or that the booking was
            not cancelled.
          </p>
        </>
      )}
      {meeting.status === 'ready' && (
        <>
          <p className="meet-headline">{meeting.service}</p>
          <p className="meet-when">{when(meeting.startsAt, meeting.timeZone)}</p>
          {meeting.state === 'early' && (
            <p className="meet-note">
              The room opens at {when(meeting.opensAt, meeting.timeZone)}. This page checks again by
              itself, so you can leave it open.
            </p>
          )}
          {meeting.state === 'open' && (
            <form className="meet-join" onSubmit={join}>
              {!token && (
                <CardField
                  label="Email address you booked with"
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              )}
              {error && (
                <p className="meet-note" role="alert">
                  {error}
                </p>
              )}
              <ActionLink type="submit" disabled={joining || (!token && email.trim() === '')}>
                {joining ? 'Opening…' : 'Join video meeting'}
              </ActionLink>
            </form>
          )}
          {meeting.state === 'closed' && (
            <p className="meet-note">This meeting has ended. Thank you for coming.</p>
          )}
        </>
      )}
    </section>
  )
}
