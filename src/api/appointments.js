import { authHeader, send } from './http.js'

// The logged-in person's own appointments, or every client's for the business owner (each with
// the client's details). Rejects with a message to show.
export async function fetchAppointments(token) {
  const response = await send({ url: '/api/appointments/', headers: authHeader(token) })
  if (!response?.ok) throw new Error('We could not load your appointments. Please try again.')
  const { time_zone: timeZone, is_owner: isOwner, appointments } = response.data
  return { timeZone, isOwner: Boolean(isOwner), appointments }
}

// Sends one request about an appointment and resolves to the answer's body, or rejects with a
// message to show.
async function change(token, id, method, body) {
  const response = await send({
    url: `/api/appointments/${id}/`,
    method,
    headers: authHeader(token),
    data: body,
  })
  if (!response?.ok) {
    throw new Error(response?.data?.detail ?? 'That did not work. Please try again.')
  }
  return response.data
}

// Cancels it: the server keeps the record, marked cancelled, and answers 204. Resolves to the new
// status.
export const cancelAppointment = async (token, id) => {
  await change(token, id, 'DELETE')
  return 'cancelled'
}

// The owner says how a visit went, or confirms or corrects what the call record decided:
// 'completed', 'attended' or 'no_show'. Resolves to the new status.
export const recordOutcome = async (token, id, outcome) =>
  (await change(token, id, 'PATCH', { outcome })).status

// Moves an appointment to a new day ('2026-12-16') and time ('09:00') on the professional's
// clock. Resolves when saved; rejects with a message to show (a taken time says so).
export async function rescheduleAppointment(token, id, { date, time }) {
  await change(token, id, 'PATCH', { date, time })
}
