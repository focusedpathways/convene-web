// Stand-in for the professional's availability and booked appointments.
// Replaced by the backend once availability management is built.

// Weekly hours as 24-hour start times, by weekday (0 = Sunday). Days left out are closed.
const weeklyStarts = {
  1: [9, 10, 11, 13, 14, 15],
  2: [9, 10, 11, 13, 14, 15],
  3: [9, 10, 11, 13, 14, 15],
  4: [9, 10, 11, 13, 14, 15],
  5: [9, 10, 11],
}

const dateKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

// Made-up bookings so some times show as taken. Depends only on the date, so it is stable.
const isTaken = (date, hour) => (date.getDate() * 7 + hour * 3) % 5 === 0

// Open start times (24-hour) for a day. Nothing for past days or closed days.
export function openTimes(date, today = new Date()) {
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  if (date < startOfToday) return []
  return (weeklyStarts[date.getDay()] ?? []).filter((hour) => !isTaken(date, hour))
}

export const hasOpenTimes = (date, today) => openTimes(date, today).length > 0

// 24-hour start time as text, such as 13 -> "1:00 pm".
export const timeLabel = (hour) => `${hour % 12 || 12}:00 ${hour < 12 ? 'am' : 'pm'}`

export { dateKey }
