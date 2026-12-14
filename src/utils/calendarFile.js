// Builds an iCalendar (.ics) file, which Apple Calendar, Google Calendar and Outlook import.
const escape = (value) => value.replace(/[\\,;]/g, '\\$&').replace(/\r?\n/g, '\\n')

// Lines are limited to 75 characters; longer ones continue after a space.
const fold = (line) => line.match(/.{1,74}/g).join('\r\n ')

// 2026-12-16T14:00:00Z, written without punctuation as iCalendar wants it.
const stamp = (date) =>
  date
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '')

// `start` is a Date (or anything `new Date` takes); `minutes` is the length. `location` is where
// to go, such as a video meeting address; calendar apps show it as a tappable link.
export function calendarFile({
  id,
  title,
  description = '',
  location = '',
  start,
  minutes,
  now = new Date(),
}) {
  const begins = new Date(start)
  const ends = new Date(begins.getTime() + minutes * 60_000)

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Convene360//Booking//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:booking-${id}@convene360`,
    `DTSTAMP:${stamp(now)}`,
    `DTSTART:${stamp(begins)}`,
    `DTEND:${stamp(ends)}`,
    fold(`SUMMARY:${escape(title)}`),
    ...(location ? [fold(`LOCATION:${escape(location)}`), fold(`URL:${location}`)] : []),
    ...(description ? [fold(`DESCRIPTION:${escape(description)}`)] : []),
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n')
}
