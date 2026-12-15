import { AxiosError } from 'axios'
import { vi } from 'vitest'
import { http } from '../api/http.js'

const realAdapter = http.defaults.adapter
let current = null

// Puts the real network back and forgets the stand-in server. Called after every test.
export function resetApi() {
  http.defaults.adapter = realAdapter
  current = null
}

// The stand-in server of the running test: a mock that has been called with
// (path, { method, headers, body }) for every request the app made.
export const currentServer = () => current

// Stands in for the server in tests. `routes` maps a path to what it answers: a body, or
// { body, status } (any status outside 200 to 299 counts as a failure), or a function that
// gets the request body and returns either. Paths not listed answer 404.
export function routeFetch(routes) {
  const server = vi.fn(async (url, options) => {
    const route = routes[url]
    if (route === undefined) return { status: 404, body: {} }
    const answer =
      typeof route === 'function' ? route(options?.body && JSON.parse(options.body)) : route
    const { body, status = 200 } =
      answer && typeof answer === 'object' && 'body' in answer ? answer : { body: answer }
    return { status, body }
  })
  http.defaults.adapter = async (config) => {
    const { status, body } = await server(config.url, {
      method: config.method.toUpperCase(),
      headers: config.headers.toJSON(),
      body: config.data,
    })
    const response = { data: body, status, statusText: '', headers: {}, config, request: {} }
    if (!config.validateStatus(status)) {
      throw new AxiosError(
        `Request failed with status code ${status}`,
        'ERR_BAD_REQUEST',
        config,
        {},
        response,
      )
    }
    return response
  }
  current = server
  return server
}

// Answers every request the same way.
export const answerAll = (body, status = 200) =>
  routeFetch(new Proxy({}, { get: () => ({ body, status }) }))
