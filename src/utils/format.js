// Small helpers for showing dates, times and prices.

// A Date as the text the server uses for a day: 2026-12-16 (the person's own calendar day).
export const dateKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

// The server's 24-hour time as text: "13:00" -> "1:00 pm".
export function timeLabel(time) {
  const [hour, minute] = time.split(':').map(Number)
  return `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'am' : 'pm'}`
}

export const durationLabel = (minutes) => `${minutes} min`
export const priceLabel = (price) => `$${price}`

// "Wednesday, December 16" for a Date.
export const dayLabel = (date) =>
  date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

// The short name of a time zone on a given day: ("America/New_York", date) -> "EST".
export function zoneLabel(timeZone, date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    timeZoneName: 'short',
  }).formatToParts(date)
  return parts.find((part) => part.type === 'timeZoneName')?.value ?? ''
}
