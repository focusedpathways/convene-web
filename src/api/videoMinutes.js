import { authHeader, send } from './http.js'

// The owner's video minutes for the last and next 30 days.
// Resolves to { limit, used, planned, remaining }, or null if they could not be fetched.
export async function fetchVideoMinutes(token) {
  const response = await send({ url: '/api/video-minutes/', headers: authHeader(token) })
  return response?.ok ? response.data : null
}
