// The owner's video minutes for the last and next 30 days.
// Resolves to { limit, used, planned, remaining }, or null if they could not be fetched.
export async function fetchVideoMinutes(token) {
  const response = await fetch('/api/video-minutes/', {
    headers: { Authorization: `Token ${token}` },
  }).catch(() => null)
  if (!response?.ok) return null
  return response.json().catch(() => null)
}
