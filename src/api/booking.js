import { dateKey } from '../utils/format.js'

// Turns a failed answer into a message to show the person.
async function failure(response) {
  const data = await response?.json().catch(() => null)
  if (response?.status === 409) {
    return data?.detail ?? 'That time was just taken. Please choose another.'
  }
  if (response?.status === 429) return 'Too many tries. Please wait a while and try again.'
  if (response?.status === 402) return data?.detail ?? 'The payment has not gone through yet.'
  if (response?.status === 503 && data?.detail) return data.detail
  if (response?.status === 400 && data) {
    return Object.values(data)
      .flat()
      .filter((message) => typeof message === 'string')
      .join(' ')
  }
  return 'Something went wrong. Please try again.'
}

// Sends a booking. Resolves when it is saved; rejects with a message to show the person.
// `time` is the server's own 24-hour text, such as "09:00". For a priced session the answer
// has `requires_payment: true` and a `client_secret`: the time is only held until it is paid.
export async function bookAppointment({ date, time, service, details, turnstileToken }) {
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
      time,
      turnstile_token: turnstileToken,
    }),
  }).catch(() => null)

  if (response?.ok) return response.json()
  throw new Error(await failure(response))
}

// Tells the server a held booking has been paid. The server asks Stripe itself before it
// believes this, then makes the booking final.
export async function confirmPayment(bookingId) {
  const response = await fetch(`/api/bookings/${bookingId}/confirm/`, { method: 'POST' }).catch(
    () => null,
  )
  if (response?.ok) return response.json()
  throw new Error(await failure(response))
}
