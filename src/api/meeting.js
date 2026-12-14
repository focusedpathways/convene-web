// What the /meet page shows for a video meeting link. Public: the link itself is the secret.
// Resolves to { state: 'early' | 'open' | 'closed', service, startsAt, opensAt, timeZone,
// joinUrl }, where joinUrl is only there while the room is open. Resolves to null if there is
// no such meeting, and rejects with a message to show if it could not be asked.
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
    joinUrl: data.join_url,
  }
}
