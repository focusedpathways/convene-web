// The owner's rules (no-show grace, cancel and reschedule cut-off, short-call limit).
// Resolves to { noShowAfterMinutes, changeCutoffHours, shortCallMinutes }; rejects with a message.
const fromServer = (data) => ({
  noShowAfterMinutes: data.no_show_after_minutes,
  changeCutoffHours: data.change_cutoff_hours,
  shortCallMinutes: data.short_call_minutes,
})

async function call(token, method, body) {
  const response = await fetch('/api/settings/', {
    method,
    headers: { Authorization: `Token ${token}`, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  }).catch(() => null)
  const data = await response?.json().catch(() => null)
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
    short_call_minutes: Number(values.shortCallMinutes),
  })
