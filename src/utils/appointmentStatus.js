// What to say about an appointment's state. Always words, never colour alone.
export const STATUS = {
  booked: 'Booked',
  cancelled: 'Cancelled',
  reschedule: 'Paid · needs a new time',
  completed: 'Completed',
  no_show: 'No-show',
  attended: 'Attended',
}

// The label for a row in the list: a normal upcoming booking needs none.
export function chipLabel(appointment) {
  if (appointment.can_close) {
    return appointment.status === 'booked'
      ? 'Ended · record the outcome'
      : `${STATUS[appointment.status]} · please check`
  }
  return appointment.status === 'booked' ? null : STATUS[appointment.status]
}

const MINUTE = 60_000
const HOUR = 60 * MINUTE

// One plain sentence about where an appointment stands right now.
export function statusLine(appointment, now) {
  const start = new Date(appointment.starts_at)
  const end = new Date(appointment.ends_at)
  if (appointment.status === 'attended') {
    const minutes = appointment.call_minutes
    const length = minutes == null ? '' : ` · ${minutes} min`
    return `Attended${length}${appointment.short_call ? ' (short call)' : ''}`
  }
  if (appointment.status !== 'booked') return STATUS[appointment.status]
  if (now >= end) return 'Ended'
  if (now >= start) return 'Under way'
  const opens = appointment.meeting_opens_at ? new Date(appointment.meeting_opens_at) : null
  if (opens && now >= opens) return 'Meeting open now'
  const minutes = Math.round((start - now) / MINUTE)
  if (minutes < 60) return `Starts in ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`
  if (start - now < 24 * HOUR) {
    const hours = Math.round((start - now) / HOUR)
    return `Starts in ${hours} ${hours === 1 ? 'hour' : 'hours'}`
  }
  const days = Math.round((start - now) / (24 * HOUR))
  return `Starts in ${days} ${days === 1 ? 'day' : 'days'}`
}

// What the owner can set a visit to, in the order shown.
export const OUTCOMES = {
  completed: 'Mark completed',
  attended: 'Mark attended',
  no_show: 'Mark no-show',
}

// The owner's main choice for a visit that can be settled: a booked one that has ended is
// completed; for an automatic outcome, the main choice is to accept it.
export const primaryOutcome = (appointment) =>
  appointment.status === 'booked' ? 'completed' : appointment.status
