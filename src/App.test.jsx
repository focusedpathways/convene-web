import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { expect, test, vi } from 'vitest'
import App from './App.jsx'
import AuthProvider from './auth/AuthProvider.jsx'

const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  )

test('home page shows the backend status', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({ ok: true, json: async () => ({ status: 'ok', database: 'ok' }) }),
  )
  renderAt('/')
  expect(await screen.findByText('API: ok, database: ok')).toBeInTheDocument()
})

test('unknown paths show the 404 page', () => {
  renderAt('/nope')
  expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
})

const fill = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } })

const mockApi = (body, ok = true, status = 200) => {
  const fetch = vi.fn().mockResolvedValue({ ok, status, json: async () => body })
  vi.stubGlobal('fetch', fetch)
  return fetch
}

test('login sends the credentials and redirects home', async () => {
  const fetch = mockApi({ token: 'abc', status: 'ok', database: 'ok' })
  renderAt('/login')
  fill('Username', 'sam')
  fill('Password', 'a-long-test-passphrase')
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }))

  expect(await screen.findByRole('heading', { name: 'Home' })).toBeInTheDocument()
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({
    username: 'sam',
    password: 'a-long-test-passphrase',
  })
})

test('login shows the error from the API', async () => {
  mockApi({ non_field_errors: ['Unable to log in with provided credentials.'] }, false, 400)
  renderAt('/login')
  fill('Username', 'sam')
  fill('Password', 'wrong')
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('Unable to log in')
})

test('signup blocks mismatched passwords without calling the API', () => {
  const fetch = mockApi({})
  renderAt('/signup')
  fill('Username', 'sam')
  fill('Email', 'sam@example.com')
  fill('Password', 'a-long-test-passphrase')
  fill('Confirm password', 'something-else')
  fireEvent.click(screen.getByRole('button', { name: 'Sign up' }))

  expect(screen.getByRole('alert')).toHaveTextContent('Passwords do not match.')
  expect(fetch).not.toHaveBeenCalled()
})

test('help page is reachable at /help', () => {
  renderAt('/help')
  expect(screen.getByRole('heading', { level: 1, name: 'Help' })).toBeInTheDocument()
})
