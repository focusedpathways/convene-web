import { useEffect, useState } from 'react'
import ActionLink from '../components/ActionLink/ActionLink.jsx'
import StepTitle from '../components/StepTitle/StepTitle.jsx'
import { fetchMeeting } from '../api/meeting.js'
import './MeetStatus.css'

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
  const [meeting, setMeeting] = useState({ status: 'loading' })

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
            <div className="meet-join">
              <ActionLink href={meeting.joinUrl}>Join video meeting</ActionLink>
            </div>
          )}
          {meeting.state === 'closed' && (
            <p className="meet-note">This meeting has ended. Thank you for coming.</p>
          )}
        </>
      )}
    </section>
  )
}
