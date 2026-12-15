import { send } from './http.js'

// What can be booked: the services on offer and the open times. Both are public.

async function getJson(path) {
  const response = await send({ url: path })
  if (!response?.ok) throw new Error('We could not load the available times. Please try again.')
  return response.data
}

// [{ id, title, description, minutes, price }], with price in dollars (left out if free).
export async function fetchServices() {
  const services = await getJson('/api/services/')
  return services.map(({ price_cents: cents, ...service }) => ({
    ...service,
    ...(cents ? { price: cents / 100 } : {}),
  }))
}

// { timeZone, days: { '2026-12-16': [{ time: '09:00', freeMinutes: 60 }] } }
export async function fetchAvailability() {
  const { time_zone: timeZone, days } = await getJson('/api/availability/')
  return {
    timeZone,
    days: Object.fromEntries(
      Object.entries(days).map(([day, times]) => [
        day,
        times.map(({ time, free_minutes: freeMinutes }) => ({ time, freeMinutes })),
      ]),
    ),
  }
}
