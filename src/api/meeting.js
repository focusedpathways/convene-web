// What the /meet page shows for a video meeting link. Public: the link itself is the secret.
// Resolves to { state: 'early' | 'open' | 'closed', service, startsAt, opensAt, timeZone,
// Resolves to null if there is no such meeting, and rejects with a message to show if it could
// not be asked. The way in is not part of it: see joinMeeting.
export async function fetchMeeting(room) {
  const response = await fetch(`/api/meetings/${encodeURIComponent(room)}/`).catch(() => null)
  if (response?.status === 404) return null
  if (!response?.ok) throw new Error('We could not check this meeting. Please try again.')
  const data = await response.json()
  return {
    state: data.state,
    service: data.service,
    startsAt: data.starts_at,
    opensAt: data.opens_at,
    timeZone: data.time_zone,
  }
}

// Asks for the way into an open room. A logged-in person is let in as themselves (pass their
// `token`); anyone else gives the email address the visit was booked with. Resolves to the
// personal token the video screen joins with, or rejects with a message to show.
export async function joinMeeting(room, { token, email }) {
  const response = await fetch(`/api/meetings/${encodeURIComponent(room)}/join/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Token ${token}` }),
    },
    body: JSON.stringify(email ? { email } : {}),
  }).catch(() => null)
  const data = await response?.json().catch(() => null)
  if (!response?.ok) {
    throw new Error(data?.detail ?? 'We could not open the room. Please try again.')
  }
  return data.auth_token
}
