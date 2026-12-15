import { authHeader, send } from './http.js'

// The owner's services: what clients can pick when they book. Prices are cents on the server and
// dollars in the form. A service with visits on record is switched off, not deleted.
const fromServer = (service) => ({
  id: service.id,
  title: service.title,
  description: service.description,
  minutes: service.minutes,
  priceCents: service.price_cents,
  active: service.active,
})

async function call(token, method, path, body) {
  const response = await send({
    url: `/api/settings/services/${path}`,
    method,
    headers: authHeader(token),
    data: body,
  })
  const data = response?.data
  if (!response?.ok) {
    const first = data && Object.values(data).flat()[0]
    throw new Error(
      typeof first === 'string' ? first : 'We could not reach your services. Please try again.',
    )
  }
  return data
}

export const fetchServices = async (token) => (await call(token, 'GET', '')).map(fromServer)

// `dollars` is what was typed: empty means free.
export const dollarsToCents = (dollars) => {
  const text = String(dollars ?? '').trim()
  return text === '' ? null : Math.round(Number(text) * 100)
}

export const centsToDollars = (cents) => (cents == null ? '' : (cents / 100).toFixed(2))

// Adds a service (no id) or changes one. Resolves to the saved service.
export async function saveService(token, id, values) {
  const body = {
    title: values.title,
    description: values.description,
    minutes: Number(values.minutes),
    price_cents: dollarsToCents(values.dollars),
    active: values.active,
  }
  return fromServer(
    id == null ? await call(token, 'POST', '', body) : await call(token, 'PUT', `${id}/`, body),
  )
}

// Deletes a service nobody has booked. One with visits on record cannot be: the server says so,
// and the way to retire it is to switch it off. Resolves when deleted; rejects with a message.
export async function deleteService(token, id) {
  await call(token, 'DELETE', `${id}/`)
}
