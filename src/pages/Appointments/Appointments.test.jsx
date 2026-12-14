import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { expect, test, vi } from 'vitest'
import App from '../../App.jsx'
import AuthProvider from '../../auth/AuthProvider.jsx'
import { routeFetch } from '../../test/api.js'

vi.mock('../../components/Turnstile/Turnstile.jsx', async () => {
  const { useEffect } = await import('react')
  return {
    default: function Turnstile({ onToken }) {
      useEffect(() => onToken('test-proof'), [onToken])
      return null
    },
  }
})

const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  )

const fill = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } })

const logIn = async (appointments) => {
  routeFetch({
    '/api/auth/login/': { token: 'abc', must_change_password: false },
    '/api/appointments/': { time_zone: 'America/New_York', appointments },
  })
  renderAt('/login')
  fill('Email or username', 'taylor@example.com')
  fill('Password', 'a-long-test-passphrase')
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }))
  await screen.findByRole('heading', { name: 'Your appointments' })
}

test('appointments are split into coming up and earlier, on the professional clock', async () => {
  const day = 24 * 60 * 60 * 1000
  const at = (offset) => new Date(Date.now() + offset).toISOString()
  await logIn([
    {
      id: 1,
      service: 'Old chat',
      starts_at: at(-3 * day),
      ends_at: at(-3 * day + 1800000),
      status: 'booked',
    },
    {
      id: 2,
      service: 'Discovery call',
      starts_at: at(3 * day),
      ends_at: at(3 * day + 1800000),
      status: 'booked',
    },
  ])
  const upcoming = await screen.findByRole('region', { name: 'Coming up' })
  expect(upcoming).toHaveTextContent('Discovery call')
  expect(upcoming).toHaveTextContent(/E[SD]T/)
  expect(screen.getByRole('region', { name: 'Earlier' })).toHaveTextContent('Old chat')
})

test('with no appointments it points to scheduling one', async () => {
  await logIn([])
  expect(await screen.findByRole('link', { name: 'Schedule a visit' })).toHaveAttribute(
    'href',
    '/schedule',
  )
})

test('the appointments page sends a logged-out visitor to log in', () => {
  routeFetch({})
  renderAt('/appointments')
  expect(screen.getByRole('heading', { name: 'Log in' })).toBeInTheDocument()
})

test('forgot password asks for the bot check proof and says the same thing for any email', async () => {
  const fetch = routeFetch({ '/api/auth/reset/': { body: null, status: 204 } })
  renderAt('/forgot-password')
  fill('Email', 'anyone@example.com')
  fireEvent.click(screen.getByRole('button', { name: 'Send the link' }))

  expect(await screen.findByRole('status')).toHaveTextContent(
    'If that email address has an account',
  )
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({
    email: 'anyone@example.com',
    turnstile_token: 'test-proof',
  })
})

test('the reset link sets a new password', async () => {
  const fetch = routeFetch({ '/api/auth/reset/confirm/': { body: null, status: 204 } })
  renderAt('/reset-password?uid=Mg&token=abc-123')
  fill('New password', 'a-brand-new-passphrase')
  fill('Confirm new password', 'a-brand-new-passphrase')
  fireEvent.click(screen.getByRole('button', { name: 'Save password' }))

  expect(await screen.findByRole('status')).toHaveTextContent('Your password is changed')
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({
    uid: 'Mg',
    token: 'abc-123',
    new_password: 'a-brand-new-passphrase',
  })
})

test('a reset link that has expired says so and offers a new one', async () => {
  routeFetch({
    '/api/auth/reset/confirm/': {
      body: { detail: 'This link is not valid or has expired. Please ask for a new one.' },
      status: 400,
    },
  })
  renderAt('/reset-password?uid=Mg&token=old')
  fill('New password', 'a-brand-new-passphrase')
  fill('Confirm new password', 'a-brand-new-passphrase')
  fireEvent.click(screen.getByRole('button', { name: 'Save password' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('not valid or has expired')
  expect(screen.getByRole('link', { name: 'Ask for a new link' })).toBeInTheDocument()
})

test('mismatched new passwords are caught before asking the server', () => {
  const fetch = routeFetch({})
  renderAt('/reset-password?uid=Mg&token=abc')
  fill('New password', 'a-brand-new-passphrase')
  fill('Confirm new password', 'something-else-entirely')
  fireEvent.click(screen.getByRole('button', { name: 'Save password' }))
  expect(screen.getByRole('alert')).toHaveTextContent('Passwords do not match.')
  expect(fetch).not.toHaveBeenCalled()
})

test('the log in page links to the forgotten password page', () => {
  renderAt('/login')
  expect(screen.getByRole('link', { name: 'Forgot your password?' })).toHaveAttribute(
    'href',
    '/forgot-password',
  )
})

test('an upcoming appointment shows its video link, and an earlier one does not', async () => {
  const day = 24 * 60 * 60 * 1000
  const at = (offset) => new Date(Date.now() + offset).toISOString()
  await logIn([
    {
      id: 1,
      service: 'Old chat',
      starts_at: at(-3 * day),
      ends_at: at(-3 * day + 1800000),
      status: 'booked',
      video_url: 'https://x.daily.co/old',
    },
    {
      id: 2,
      service: 'Next chat',
      starts_at: at(2 * day),
      ends_at: at(2 * day + 1800000),
      status: 'booked',
      video_url: 'https://x.daily.co/next',
    },
    {
      id: 3,
      service: 'No room',
      starts_at: at(3 * day),
      ends_at: at(3 * day + 1800000),
      status: 'booked',
      video_url: null,
    },
  ])
  const links = await screen.findAllByRole('link', { name: 'Join video meeting' })
  expect(links).toHaveLength(1)
  expect(links[0]).toHaveAttribute('href', 'https://x.daily.co/next')
})

test('an owner sees every booking with the client details', async () => {
  const day = 24 * 60 * 60 * 1000
  const at = (offset) => new Date(Date.now() + offset).toISOString()
  routeFetch({
    '/api/auth/login/': { token: 'abc', must_change_password: false, is_owner: true },
    '/api/appointments/': {
      time_zone: 'America/New_York',
      is_owner: true,
      appointments: [
        {
          id: 1,
          service: 'Discovery call',
          starts_at: at(2 * day),
          ends_at: at(2 * day + 1800000),
          status: 'booked',
          video_url: null,
          client: { name: 'Ada Lee', email: 'ada@example.com', phone: '407 555 0101' },
          note: 'Bring questions',
        },
      ],
    },
  })
  renderAt('/login')
  fill('Email or username', 'owner')
  fill('Password', 'a-long-test-passphrase')
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }))

  expect(await screen.findByRole('heading', { name: 'All appointments' })).toBeInTheDocument()
  expect(await screen.findByText(/Ada Lee/)).toBeInTheDocument()
  expect(screen.getByText(/ada@example.com · 407 555 0101/)).toBeInTheDocument()
  expect(screen.getByText(/Bring questions/)).toBeInTheDocument()
})

test('a client does not see other details, and Sign out ends the session', async () => {
  await logIn([])
  expect(screen.queryByRole('heading', { name: 'All appointments' })).not.toBeInTheDocument()
  const fetch = globalThis.fetch

  fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))
  expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument()
  const call = fetch.mock.calls.find(([url]) => url === '/api/auth/logout/')
  expect(call[1].method).toBe('POST')
  expect(call[1].headers.Authorization).toBe('Token abc')
  // Signed out: the account links are gone, and the appointments page asks to log in.
  expect(screen.queryByRole('button', { name: 'Sign out' })).not.toBeInTheDocument()
})

test('the account links only show while logged in', () => {
  routeFetch({})
  renderAt('/login')
  expect(screen.queryByRole('button', { name: 'Sign out' })).not.toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'Appointments' })).not.toBeInTheDocument()
})
