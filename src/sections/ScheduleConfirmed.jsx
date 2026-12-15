import ActionLink from '../components/ActionLink/ActionLink.jsx'
import StepTitle from '../components/StepTitle/StepTitle.jsx'
import { useProfile } from '../profile/ProfileContext.js'
import { calendarFile } from '../utils/calendarFile.js'
import { dayLabel, timeLabel } from '../utils/format.js'
import './ScheduleConfirmed.css'

// Shown once the booking is saved. `booking` is what the server answered: its id and start time.
export default function ScheduleConfirmed({ date, time, service, email, booking }) {
  const { fullName } = useProfile()
  const file = calendarFile({
    id: booking.id,
    title: `${service.title} with ${fullName}`,
    start: booking.starts_at,
    minutes: service.minutes,
    // The video meeting, when there is one: shown in the calendar's location field.
    location: booking.video_url ?? '',
    description: booking.video_url ? `Join the video meeting: ${booking.video_url}` : '',
  })

  return (
    <section className="schedule-confirmed" aria-labelledby="confirmed-title">
      <StepTitle id="confirmed-title">You are booked</StepTitle>
      <p className="schedule-confirmed-when">
        {service.title}
        <br />
        {dayLabel(date)} · {timeLabel(time.time)}
      </p>
      <p className="schedule-confirmed-note">
        {service.price !== undefined && 'Payment received. '}We have emailed the details to{' '}
        <strong>{email}</strong>, including your video meeting link. You can also find it under your
        appointments once you log in.
      </p>
      <aside className="schedule-confirmed-notice">
        <p className="schedule-confirmed-notice-title">First booking? Check your email.</p>
        <p>
          It includes a one-time password. Use it with your email address to log in and see your
          appointments. You will then choose a password of your own.
        </p>
      </aside>
      <div className="schedule-confirmed-calendar">
        <ActionLink
          variant="outline"
          href={`data:text/calendar;charset=utf-8,${encodeURIComponent(file)}`}
          download={`${service.title.replaceAll(' ', '-')}.ics`}
        >
          Add to calendar
        </ActionLink>
      </div>
    </section>
  )
}
