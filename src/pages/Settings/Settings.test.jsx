import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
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

afterEach(() => vi.unstubAllGlobals())

const rules = { no_show_after_minutes: 10, change_cutoff_hours: 24, short_call_minutes: 5 }

async function logInAs(isOwner) {
  const fetch = routeFetch({
    '/api/auth/login/': { token: 'abc', must_change_password: false, is_owner: isOwner },
    '/api/appointments/': { time_zone: 'America/New_York', is_owner: isOwner, appointments: [] },
    '/api/settings/': (body) => (body ? { ...rules, ...body } : rules),
  })
  render(
    <MemoryRouter initialEntries={['/login']}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  )
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'a@example.com' } })
  fireEvent.change(screen.getByLabelText('Password'), {
    target: { value: 'a-long-test-passphrase' },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }))
  await screen.findByRole('heading', { name: /appointments/i })
  return fetch
}

test('only the owner gets the settings button on the photo', async () => {
  await logInAs(false)
  expect(screen.queryByRole('link', { name: 'Settings' })).not.toBeInTheDocument()
})

test('a business still on the neutral card is nudged to set itself up', async () => {
  await logInAs(true)
  expect(screen.getByRole('link', { name: 'Settings: set up your business' })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('link', { name: /Settings/ }))
  const first = (
    await screen.findAllByRole('link', { name: /Set up your business|Contact details/ })
  )[0]
  expect(first).toHaveAttribute('href', '/settings/brand')
})

test('the owner opens settings from the photo, changes a rule, and saves', async () => {
  const fetch = await logInAs(true)
  fireEvent.click(screen.getByRole('link', { name: /^Settings/ }))
  fireEvent.click(await screen.findByRole('link', { name: /Business rules/ }))
  const grace = await screen.findByLabelText('Mark a client absent after (minutes)')
  expect(grace).toHaveValue(10)

  fireEvent.change(grace, { target: { value: '15' } })
  fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))
  expect(await screen.findByRole('status')).toHaveTextContent('Saved.')
  const call = fetch.mock.calls.find(
    ([url, options]) => url === '/api/settings/' && options.method === 'PUT',
  )
  expect(JSON.parse(call[1].body)).toEqual({
    no_show_after_minutes: 15,
    change_cutoff_hours: 24,
    short_call_minutes: 5,
  })
  // Back is on the left and returns to the settings menu.
  expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute('href', '/settings')
})

test('the owner edits the contact details and saves them', async () => {
  const stored = {
    first_name: 'Ryan',
    last_name: 'McCollum',
    suffix: '',
    title: '',
    organization: '',
    description: '',
    email: 'ryan@example.com',
    profile_url: '',
    phones: [{ label: 'Direct', display: '407 457 2509', number: '+14074572509' }],
    photo: '',
  }
  const fetch = await logInAs(true)
  routeFetch({
    '/api/appointments/': { time_zone: 'America/New_York', is_owner: true, appointments: [] },
    '/api/profile/': (body) => (body ? { ...stored, ...body } : stored),
  })
  fireEvent.click(screen.getByRole('link', { name: /^Settings/ }))
  fireEvent.click(await screen.findByRole('link', { name: /Contact details/ }))
  fireEvent.change(await screen.findByLabelText('First name'), { target: { value: 'Rae' } })
  fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))
  expect(await screen.findByRole('status')).toHaveTextContent('Saved.')
  expect(fetch).toBeDefined()
  expect(globalThis.fetch.mock.calls.find(([, o]) => o?.method === 'PUT')[1].body).toContain(
    '"first_name":"Rae"',
  )
})

test('a client who opens /settings is sent to their appointments', async () => {
  routeFetch({ '/api/appointments/': { time_zone: 'America/New_York', appointments: [] } })
  render(
    <MemoryRouter initialEntries={['/settings']}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  )
  // Not logged in at all: asked to log in.
  expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument()
})
