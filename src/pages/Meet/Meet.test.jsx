import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import App from '../../App.jsx'
import AuthProvider from '../../auth/AuthProvider.jsx'
import { routeFetch } from '../../test/api.js'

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
  expect(screen.queryByRole('link', { name: 'Join video meeting' })).not.toBeInTheDocument()
})

test('while it is open there is a button into the Daily room', async () => {
  open({ ...meeting, state: 'open', join_url: 'https://x.daily.co/c-abc' })
  const join = await screen.findByRole('link', { name: 'Join video meeting' })
  expect(join).toHaveAttribute('href', 'https://x.daily.co/c-abc')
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
    json: async () => ({ ...meeting, state: 'open', join_url: 'https://x.daily.co/c-abc' }),
  }))
  await vi.advanceTimersByTimeAsync(30_000)
  await waitFor(() =>
    expect(screen.getByRole('link', { name: 'Join video meeting' })).toBeInTheDocument(),
  )
})
