import { dateKey } from '../data/availability.js'

// Sends a booking. Resolves when it is saved; rejects with a message to show the person.
export async function bookAppointment({ date, time, service, details }) {
  const response = await fetch('/api/bookings/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      first_name: details.firstName.trim(),
      last_name: details.lastName.trim(),
      email: details.email.trim(),
      phone: details.phone.trim(),
      note: details.note.trim(),
      service: service.id,
      date: dateKey(date),
      time: `${String(time).padStart(2, '0')}:00`,
    }),
  }).catch(() => null)

  if (response?.ok) return response.json()

  const data = await response?.json().catch(() => null)
  if (response?.status === 409 || response?.status === 429) {
    throw new Error(data?.detail ?? 'Too many tries. Please wait a while and try again.')
  }
  if (response?.status === 400 && data) {
    throw new Error(
      Object.values(data)
        .flat()
        .filter((message) => typeof message === 'string')
        .join(' '),
    )
  }
  throw new Error('Something went wrong. Please try again.')
}
