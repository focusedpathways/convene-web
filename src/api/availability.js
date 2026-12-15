// When clients can book: seven days, each open for one stretch or closed, and how many days
// ahead they may book. Resolves to { days: [{ weekday, open, start, end }], maxDaysAhead,
// timeZone }; rejects with a message.
async function call(token, method, body) {
  const response = await fetch('/api/availability/settings/', {
    method,
    headers: { Authorization: `Token ${token}`, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  }).catch(() => null)
  const data = await response?.json().catch(() => null)
  if (!response?.ok) {
    const first =
      data &&
      Object.values(data)
        .flat(4)
        .find((item) => typeof item === 'string')
    throw new Error(first ?? 'We could not reach your availability. Please try again.')
  }
  return { days: data.days, maxDaysAhead: data.max_days_ahead, timeZone: data.time_zone }
}

export const fetchAvailability = (token) => call(token, 'GET')

export const saveAvailability = (token, { days, maxDaysAhead }) =>
  call(token, 'PUT', { days, max_days_ahead: Number(maxDaysAhead) })
