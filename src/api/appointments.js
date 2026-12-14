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
