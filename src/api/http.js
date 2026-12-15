import axios from 'axios'

// The one axios instance every call to the server goes through. Tests swap its adapter to stand
// in for the server (see src/test/api.js). Paths are written as /api/...; VITE_API_URL is the
// server's address when the site is hosted apart from it (such as on GitHub Pages) and is empty
// when the same address serves both (development and the live site).
export const http = axios.create({ baseURL: import.meta.env.VITE_API_URL ?? '' })

// Turns an address the server gave (such as a picture at /api/media/...) into one the browser can
// load: when the site is hosted apart from the server, the server's address goes in front.
export const serverUrl = (path) =>
  path && path.startsWith('/') ? `${http.defaults.baseURL ?? ''}${path}` : path

// What every call needs to say who is asking.
export const authHeader = (token) => (token ? { Authorization: `Token ${token}` } : {})

// Sends a request and resolves to { ok, status, data } for ANY answer the server gives, including
// errors (400, 404, ...): the callers read the status and the server's own message. `data` is the
// parsed JSON, or null when the answer has none (such as a 204). Resolves to null when there was
// no answer at all (no connection), so callers can tell "no answer" from "an error answer".
export async function send(config) {
  try {
    const reply = await http.request({ validateStatus: () => true, ...config })
    const json = reply.data !== null && typeof reply.data === 'object'
    return {
      ok: reply.status >= 200 && reply.status < 300,
      status: reply.status,
      data: json ? reply.data : null,
    }
  } catch {
    return null
  }
}
