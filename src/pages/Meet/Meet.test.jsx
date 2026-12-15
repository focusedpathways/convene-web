import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import App from '../../App.jsx'
import AuthProvider from '../../auth/AuthProvider.jsx'
import { routeFetch } from '../../test/api.js'

// The video screen is Cloudflare's; here it only has to be given the personal token.
vi.mock('../../components/MeetRoom/MeetRoom.jsx', () => ({
  default: ({ authToken }) => <p>In the call with {authToken}</p>,
}))

const meeting = {
  service: 'Discovery call',
  starts_at: '2026-12-16T14:00:00Z',
  opens_at: '2026-12-16T13:45:00Z',
  time_zone: 'America/New_York',
}

const open = (answer, room = 'c-abc') => {
  const fetch = routeFetch({ [`/api/meetings/${room}/`]: answer })
  render(
    <MemoryRouter initialEntries={[`/meet/${room}`]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  )
  return fetch
}

afterEach(() => vi.useRealTimers())

test('before the room opens it says when, and has no way in', async () => {
  open({ ...meeting, state: 'early' })
  expect(await screen.findByText('Discovery call')).toBeInTheDocument()
  expect(screen.getByText(/The room opens at .*8:45 AM EST/)).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Join video meeting' })).not.toBeInTheDocument()
  // Back returns to the appointments list, not the landing page.
  expect(screen.getByRole('link', { name: 'Back to appointments' })).toHaveAttribute(
    'href',
    '/appointments',
  )
})

test('while it is open, the booking email lets you into the video call', async () => {
  const fetch = open({ ...meeting, state: 'open' })
  fetch.mockImplementation(async (url, options) => ({
    ok: true,
    status: 200,
    json: async () =>
      url.endsWith('/join/') ? { auth_token: 'tok' } : { ...meeting, state: 'open' },
    options,
  }))
  const join = await screen.findByRole('button', { name: 'Join video meeting' })
  expect(join).toBeDisabled() // It needs the email first.
  fireEvent.change(screen.getByLabelText('Email address you booked with'), {
    target: { value: 'taylor@example.com' },
  })
  fireEvent.click(join)
  expect(await screen.findByText('In the call with tok')).toBeInTheDocument()
  const call = fetch.mock.calls.find(([url]) => url.endsWith('/join/'))
  expect(JSON.parse(call[1].body)).toEqual({ email: 'taylor@example.com' })
})

test('a wrong email shows the reason and stays on the page', async () => {
  const fetch = open({ ...meeting, state: 'open' })
  fetch.mockImplementation(async (url) =>
    url.endsWith('/join/')
      ? {
          ok: false,
          status: 403,
          json: async () => ({
            detail: 'That is not the email address this visit was booked with.',
          }),
        }
      : { ok: true, status: 200, json: async () => ({ ...meeting, state: 'open' }) },
  )
  fireEvent.change(await screen.findByLabelText('Email address you booked with'), {
    target: { value: 'nope@example.com' },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Join video meeting' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('not the email address')
})

test('after it ends it says so', async () => {
  open({ ...meeting, state: 'closed' })
  expect(await screen.findByText(/This meeting has ended/)).toBeInTheDocument()
})

test('an unknown link says it was not found', async () => {
  open({ body: {}, status: 404 })
  expect(await screen.findByText('We could not find this meeting.')).toBeInTheDocument()
})

test('while early it checks again by itself, and shows the way in once open', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true }) // Before the page asks, so its timer is ours.
  const fetch = open({ ...meeting, state: 'early' })
  await screen.findByText(/The room opens at/)
  expect(fetch).toHaveBeenCalledTimes(1)

  fetch.mockImplementation(async () => ({
    ok: true,
    status: 200,
    json: async () => ({ ...meeting, state: 'open' }),
  }))
  await vi.advanceTimersByTimeAsync(30_000)
  await waitFor(() =>
    expect(screen.getByRole('button', { name: 'Join video meeting' })).toBeInTheDocument(),
  )
})
