// The logged-in person's own appointments, or every client's for the business owner (each with
// the client's details). Rejects with a message to show.
export async function fetchAppointments(token) {
  const response = await fetch('/api/appointments/', {
    headers: { Authorization: `Token ${token}` },
  }).catch(() => null)
  if (!response?.ok) throw new Error('We could not load your appointments. Please try again.')
  const { time_zone: timeZone, is_owner: isOwner, appointments } = await response.json()
  return { timeZone, isOwner: Boolean(isOwner), appointments }
}

// Sends one change to an appointment and resolves to its new status, or rejects with a message.
async function change(token, id, action, body) {
  const response = await fetch(`/api/appointments/${id}/${action}/`, {
    method: 'POST',
    headers: { Authorization: `Token ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body ?? {}),
  }).catch(() => null)
  if (!response?.ok) {
    const detail = await response?.json().catch(() => null)
    throw new Error(detail?.detail ?? 'That did not work. Please try again.')
  }
  return (await response.json()).status
}

export const cancelAppointment = (token, id) => change(token, id, 'cancel')

// The owner says how a visit went, or confirms or corrects what the call record decided:
// 'completed', 'attended' or 'no_show'.
export const recordOutcome = (token, id, outcome) => change(token, id, 'outcome', { outcome })

// Moves an appointment to a new day ('2026-12-16') and time ('09:00') on the professional's
// clock. Resolves when saved; rejects with a message to show (a taken time says so).
export async function rescheduleAppointment(token, id, { date, time }) {
  await change(token, id, 'reschedule', { date, time })
}
