import { authHeader, send } from './http.js'

// The owner's policies (no-show grace, cancel and reschedule cut-off).
// Resolves to { noShowAfterMinutes, changeCutoffHours }; rejects with a message.
const fromServer = (data) => ({
  noShowAfterMinutes: data.no_show_after_minutes,
  changeCutoffHours: data.change_cutoff_hours,
})

async function call(token, method, body) {
  const response = await send({
    url: '/api/settings/',
    method,
    headers: authHeader(token),
    data: body,
  })
  const data = response?.data
  if (!response?.ok) {
    const first = data && Object.values(data).flat()[0]
    throw new Error(
      typeof first === 'string' ? first : 'We could not reach your settings. Please try again.',
    )
  }
  return fromServer(data)
}

export const fetchSettings = (token) => call(token, 'GET')

export const saveSettings = (token, values) =>
  call(token, 'PUT', {
    no_show_after_minutes: Number(values.noShowAfterMinutes),
    change_cutoff_hours: Number(values.changeCutoffHours),
  })
