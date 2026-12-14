import { vi } from 'vitest'

// Stands in for the server in tests. `routes` maps a path to what it answers: a body, or
// { body, status } (any status outside 200 to 299 counts as a failure), or a function that
// gets the request body and returns either. Paths not listed answer 404.
export function routeFetch(routes) {
  const fetch = vi.fn(async (url, options) => {
    const route = routes[url]
    if (route === undefined) return { ok: false, status: 404, json: async () => ({}) }
    const answer =
      typeof route === 'function' ? route(options?.body && JSON.parse(options.body)) : route
    const { body, status = 200 } =
      answer && typeof answer === 'object' && 'body' in answer ? answer : { body: answer }
    return { ok: status >= 200 && status < 300, status, json: async () => body }
  })
  vi.stubGlobal('fetch', fetch)
  return fetch
}
