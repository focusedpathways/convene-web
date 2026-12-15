import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import App from '../../App.jsx'
import AuthProvider from '../../auth/AuthProvider.jsx'
import { routeFetch } from '../../test/api.js'

afterEach(() => vi.unstubAllGlobals())

const services = [
  {
    id: 1,
    slug: 'chat',
    title: 'Chat',
    description: '',
    minutes: 30,
    price_cents: null,
    active: true,
  },
  {
    id: 2,
    slug: 'coach',
    title: 'Coaching',
    description: 'x',
    minutes: 60,
    price_cents: 15000,
    active: false,
  },
]

async function openServices() {
  const fetch = routeFetch({
    '/api/auth/login/': { token: 'abc', must_change_password: false, is_owner: true },
    '/api/appointments/': { time_zone: 'America/New_York', is_owner: true, appointments: [] },
    '/api/settings/services/': (body) => (body ? { id: 3, ...body } : services),
    '/api/settings/services/2/': (body) => ({ id: 2, ...body }),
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
  fireEvent.click(screen.getByRole('link', { name: /Settings/ }))
  fireEvent.click(await screen.findByRole('link', { name: /Services/ }))
  return fetch
}

test('the owner sees every service, with the switched-off ones marked', async () => {
  await openServices()
  expect(await screen.findByText('30 minutes · Free')).toBeInTheDocument()
  expect(screen.getByText('60 minutes · $150.00 · Off')).toBeInTheDocument()
})

test('changing a service sends its length, price in cents and on or off', async () => {
  const fetch = await openServices()
  fireEvent.click(await screen.findByRole('link', { name: /Coaching/ }))
  const name = await screen.findByLabelText('Name')
  expect(name).toHaveValue('Coaching')
  fireEvent.change(screen.getByLabelText('Length'), { target: { value: '90' } })
  fireEvent.change(screen.getByLabelText(/Price in dollars/), { target: { value: '175.50' } })
  fireEvent.click(screen.getByLabelText('Clients can book this'))
  fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))
  await waitFor(() =>
    expect(
      fetch.mock.calls.some(
        ([url, o]) => url === '/api/settings/services/2/' && o.method === 'PUT',
      ),
    ).toBe(true),
  )
  const call = fetch.mock.calls.find(([url]) => url === '/api/settings/services/2/')
  expect(JSON.parse(call[1].body)).toEqual({
    title: 'Coaching',
    description: 'x',
    minutes: 90,
    price_cents: 17550,
    active: true,
  })
})

test('adding a service with no price makes it free', async () => {
  const fetch = await openServices()
  fireEvent.click(await screen.findByRole('link', { name: 'Add a service' }))
  fireEvent.change(await screen.findByLabelText('Name'), { target: { value: 'Intro' } })
  fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))
  await waitFor(() =>
    expect(
      fetch.mock.calls.some(([url, o]) => url === '/api/settings/services/' && o.method === 'POST'),
    ).toBe(true),
  )
  const call = fetch.mock.calls.find(
    ([url, o]) => url === '/api/settings/services/' && o.method === 'POST',
  )
  expect(JSON.parse(call[1].body)).toMatchObject({ title: 'Intro', minutes: 60, price_cents: null })
})

test('an unused service can be deleted after a second, confirming click', async () => {
  const fetch = await openServices()
  fireEvent.click(await screen.findByRole('link', { name: /Coaching/ }))
  fireEvent.click(await screen.findByRole('button', { name: 'Delete this service' }))
  expect(fetch.mock.calls.some(([, o]) => o?.method === 'DELETE')).toBe(false)
  fireEvent.click(screen.getByRole('button', { name: 'Yes, delete' }))
  await waitFor(() =>
    expect(
      fetch.mock.calls.some(
        ([url, o]) => url === '/api/settings/services/2/' && o.method === 'DELETE',
      ),
    ).toBe(true),
  )
})

test('adding a service has no delete button', async () => {
  await openServices()
  fireEvent.click(await screen.findByRole('link', { name: 'Add a service' }))
  await screen.findByLabelText('Name')
  expect(screen.queryByRole('button', { name: 'Delete this service' })).not.toBeInTheDocument()
})
