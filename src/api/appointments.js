// The logged-in person's own appointments. Rejects with a message to show.
export async function fetchAppointments(token) {
  const response = await fetch('/api/appointments/', {
    headers: { Authorization: `Token ${token}` },
  }).catch(() => null)
  if (!response?.ok) throw new Error('We could not load your appointments. Please try again.')
  const { time_zone: timeZone, appointments } = await response.json()
  return { timeZone, appointments }
}
