import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import App from '../../App.jsx'
import AuthProvider from '../../auth/AuthProvider.jsx'
import { currentServer, routeFetch } from '../../test/api.js'
import { dateKey } from '../../utils/format.js'

vi.mock('../../components/Turnstile/Turnstile.jsx', async () => {
  const { useEffect } = await import('react')
  return {
    default: function Turnstile({ onToken }) {
      useEffect(() => onToken('test-proof'), [onToken])
      return null
    },
  }
})

afterEach(() => vi.useRealTimers())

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
  fill('Email', 'taylor@example.com')
  fill('Password', 'a-long-test-passphrase')
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }))
  await screen.findByRole('heading', { name: 'Your appointments' })
}

const open = (name) => fireEvent.click(screen.getByRole('button', { name: new RegExp(name) }))

test('only upcoming appointments are shown, on the professional clock', async () => {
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
  expect(await screen.findByText('Discovery call')).toBeInTheDocument()
  expect(screen.getByText(/All times in E[SD]T/)).toBeInTheDocument()
  expect(screen.queryByText('Booked')).not.toBeInTheDocument() // Plain bookings need no label.
  open('Discovery call')
  expect(screen.getByRole('status')).toHaveTextContent('Starts in 3 days')
  fireEvent.click(screen.getByRole('button', { name: 'Back' }))
  // Earlier appointments are not part of this page.
  expect(screen.queryByText('Old chat')).not.toBeInTheDocument()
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
      video_url: 'https://example.com/meet/old',
    },
    {
      id: 2,
      service: 'Next chat',
      starts_at: at(2 * day),
      ends_at: at(2 * day + 1800000),
      status: 'booked',
      video_url: 'http://localhost:5173/meet/c-next',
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
  await screen.findByText('Next chat')
  expect(screen.queryByText('Old chat')).not.toBeInTheDocument()
  // The list stays minimal: links appear only once an appointment is opened.
  expect(screen.queryByRole('link', { name: 'Join video meeting' })).not.toBeInTheDocument()
  open('Next chat')
  expect(screen.getByRole('link', { name: 'Join video meeting' })).toHaveAttribute(
    'href',
    '/meet/c-next',
  )
  expect(screen.getByRole('link', { name: 'Add to calendar' })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Back' }))
  open('No room')
  expect(screen.queryByRole('link', { name: /video meeting/i })).not.toBeInTheDocument()
})

test('every appointment with a video link has a Join button, and the calendar file has it', async () => {
  const day = 24 * 60 * 60 * 1000
  const at = (offset) => new Date(Date.now() + offset).toISOString()
  const make = (id, service, offset, video_url) => ({
    id,
    service,
    starts_at: at(offset),
    ends_at: at(offset + 1800000),
    status: 'booked',
    video_url,
  })
  await logIn([
    make(1, 'First chat', 1 * day, 'http://localhost:5173/meet/c-first'),
    make(2, 'Second chat', 2 * day, 'http://localhost:5173/meet/c-second'),
  ])
  await screen.findByText('First chat')
  open('First chat')
  expect(screen.getByRole('link', { name: 'Join video meeting' })).toHaveAttribute(
    'href',
    '/meet/c-first',
  )
  const calendar = screen.getByRole('link', { name: 'Add to calendar' })
  const ics = decodeURIComponent(calendar.getAttribute('href').split(',')[1])
  expect(ics).toContain('LOCATION:http://localhost:5173/meet/c-first')
  fireEvent.click(screen.getByRole('button', { name: 'Back' }))
  open('Second chat')
  expect(screen.getByRole('link', { name: 'Join video meeting' })).toHaveAttribute(
    'href',
    '/meet/c-second',
  )
})

const ownerLogIn = async (appointments) => {
  routeFetch({
    '/api/auth/login/': { token: 'abc', must_change_password: false, is_owner: true },
    '/api/appointments/': { time_zone: 'America/New_York', is_owner: true, appointments },
  })
  renderAt('/login')
  fill('Email', 'owner')
  fill('Password', 'a-long-test-passphrase')
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }))
  await screen.findByRole('heading', { name: 'All appointments' })
}

const owned = (id, service, offset, extra = {}) => ({
  id,
  service,
  starts_at: new Date(Date.now() + offset).toISOString(),
  ends_at: new Date(Date.now() + offset + 1800000).toISOString(),
  status: 'booked',
  video_url: null,
  client: { name: 'Ada Lee', email: 'ada@example.com', phone: '407 555 0101' },
  note: 'Bring questions',
  ...extra,
})

test('an owner sees every upcoming booking with tappable client details', async () => {
  const day = 24 * 60 * 60 * 1000
  await ownerLogIn([owned(1, 'Discovery call', 2 * day), owned(2, 'Old chat', -3 * day)])

  expect(await screen.findByText('Discovery call')).toBeInTheDocument()
  expect(screen.queryByText('Old chat')).not.toBeInTheDocument()
  expect(screen.queryByText('Ada Lee')).not.toBeInTheDocument() // Minimal list.
  open('Discovery call')
  expect(screen.getByText('Ada Lee')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'ada@example.com' })).toHaveAttribute(
    'href',
    'mailto:ada@example.com',
  )
  expect(screen.getByRole('link', { name: '407 555 0101' })).toHaveAttribute(
    'href',
    'tel:4075550101',
  )
  expect(screen.getByText(/Bring questions/)).toBeInTheDocument()
})

test('the card is a queue: only the next three show, with a note about the rest', async () => {
  const hour = 60 * 60 * 1000
  await logIn(
    Array.from({ length: 7 }, (_, i) => ({
      id: i + 1,
      service: `Chat ${i + 1}`,
      starts_at: new Date(Date.now() + (i + 1) * 24 * hour).toISOString(),
      ends_at: new Date(Date.now() + (i + 1) * 24 * hour + 1800000).toISOString(),
      status: 'booked',
      video_url: null,
    })),
  )
  expect(await screen.findByText('Chat 1')).toBeInTheDocument()
  expect(screen.getByText('Chat 3')).toBeInTheDocument()
  expect(screen.queryByText('Chat 4')).not.toBeInTheDocument()
  expect(screen.getByText('Showing the next 3 of 7 appointments.')).toBeInTheDocument()
})

test('when a meeting ends it drops off and the next one joins the queue', async () => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
  vi.setSystemTime(new Date('2026-12-16T17:00:00Z'))
  const hour = 60 * 60 * 1000
  const start = (i) => Date.now() + i * hour // Chat 1 runs 1:00 to 1:30 from now, and so on.
  await logIn(
    Array.from({ length: 7 }, (_, i) => ({
      id: i + 1,
      service: `Chat ${i + 1}`,
      starts_at: new Date(start(i + 1)).toISOString(),
      ends_at: new Date(start(i + 1) + 1800000).toISOString(),
      status: 'booked',
      video_url: null,
    })),
  )
  expect(await screen.findByText('Chat 1')).toBeInTheDocument()
  expect(screen.queryByText('Chat 4')).not.toBeInTheDocument()

  // 100 minutes later Chat 1 (over at 1:30) has passed; Chat 2 (2:00) has not started.
  await act(async () => {
    await vi.advanceTimersByTimeAsync(100 * 60_000)
  })
  expect(screen.queryByText('Chat 1')).not.toBeInTheDocument()
  expect(screen.getByText('Chat 2')).toBeInTheDocument()
  expect(screen.getByText('Chat 4')).toBeInTheDocument() // The queue moved up.
  expect(screen.queryByText('Chat 5')).not.toBeInTheDocument()
  expect(screen.getByText('Showing the next 3 of 6 appointments.')).toBeInTheDocument()
})

test('three or fewer appointments carry no queue note', async () => {
  const day = 24 * 60 * 60 * 1000
  await logIn([
    {
      id: 1,
      service: 'Only chat',
      starts_at: new Date(Date.now() + day).toISOString(),
      ends_at: new Date(Date.now() + day + 1800000).toISOString(),
      status: 'booked',
      video_url: null,
    },
  ])
  await screen.findByText('Only chat')
  expect(screen.queryByText(/Showing the next/)).not.toBeInTheDocument()
})

test('a paid booking that lost its time stays in the owner list, first and labelled', async () => {
  const day = 24 * 60 * 60 * 1000
  await ownerLogIn([
    owned(1, 'Fine chat', 2 * day),
    // Needs a new time whenever its original time was, even if that has passed.
    owned(2, 'Lost chat', -1 * day, { status: 'reschedule' }),
  ])
  await screen.findByText('Lost chat')
  expect(screen.getByText('Paid · needs a new time')).toBeInTheDocument()
  expect(screen.getByText('Fine chat')).toBeInTheDocument()
  const rows = screen.getAllByRole('button', { name: /Show details/ })
  expect(rows[0]).toHaveTextContent('Lost chat')
  expect(screen.queryByRole('tab')).not.toBeInTheDocument()
})

test('opening an appointment shows the whole note, and back returns to the list', async () => {
  const day = 24 * 60 * 60 * 1000
  await ownerLogIn([owned(1, 'Chat', 2 * day, { note: 'x'.repeat(200) })])
  await screen.findByText('Chat')
  open('Chat')
  expect(screen.getByText(`“${'x'.repeat(200)}”`)).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Back' }))
  expect(screen.queryByText(/xxxx/)).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: /^Chat/ })).toBeInTheDocument()
})

test('a client does not see other details, and Sign out ends the session', async () => {
  await logIn([])
  expect(screen.queryByRole('heading', { name: 'All appointments' })).not.toBeInTheDocument()
  const fetch = currentServer()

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

test('logging in with a one-time password goes to the card form that sets a new one', async () => {
  const fetch = routeFetch({
    '/api/auth/login/': { token: 'abc', must_change_password: true },
    '/api/auth/password/': { body: {}, status: 204 },
    '/api/appointments/': { time_zone: 'America/New_York', appointments: [] },
  })
  const { container } = renderAt('/login')
  fill('Email', 'taylor@example.com')
  fill('Password', 'ONETIMEPW1')
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }))

  expect(await screen.findByRole('heading', { name: 'Choose your password' })).toBeInTheDocument()
  expect(container.querySelector('.card')).toBeInTheDocument()
  fill('Current password', 'ONETIMEPW1')
  fill('New password', 'a-brand-new-passphrase')
  fireEvent.click(screen.getByRole('button', { name: 'Save password' }))

  expect(await screen.findByRole('heading', { name: 'Your appointments' })).toBeInTheDocument()
  const call = fetch.mock.calls.find(([url]) => url === '/api/auth/password/')
  expect(JSON.parse(call[1].body)).toEqual({
    current_password: 'ONETIMEPW1',
    new_password: 'a-brand-new-passphrase',
  })
  expect(call[1].headers.Authorization).toBe('Token abc')
})

const ago = (ms) => new Date(Date.now() - ms).toISOString()

test('opening an appointment says where it stands', async () => {
  const day = 24 * 60 * 60 * 1000
  await logIn([
    {
      id: 1,
      service: 'Chat',
      starts_at: new Date(Date.now() + 2 * day).toISOString(),
      ends_at: new Date(Date.now() + 2 * day + 1800000).toISOString(),
      status: 'booked',
      video_url: null,
      can_change: true,
    },
  ])
  await screen.findByText('Chat')
  open('Chat')
  expect(screen.getByRole('status')).toHaveTextContent('Starts in 2 days')
})

test('a client cancels after confirming, and it leaves the queue for the next one', async () => {
  const day = 24 * 60 * 60 * 1000
  const fetch = routeFetch({
    '/api/auth/login/': { token: 'abc', must_change_password: false },
    '/api/appointments/': {
      time_zone: 'America/New_York',
      appointments: [
        {
          id: 7,
          service: 'Coaching',
          price_cents: 15000,
          starts_at: new Date(Date.now() + 3 * day).toISOString(),
          ends_at: new Date(Date.now() + 3 * day + 3600000).toISOString(),
          status: 'booked',
          video_url: null,
          can_change: true,
          can_close: false,
        },
        {
          id: 8,
          service: 'Chat',
          price_cents: 0,
          starts_at: new Date(Date.now() + 4 * day).toISOString(),
          ends_at: new Date(Date.now() + 4 * day + 1800000).toISOString(),
          status: 'booked',
          video_url: null,
          can_change: true,
          can_close: false,
        },
      ],
    },
    '/api/appointments/7/': { body: null, status: 204 },
  })
  renderAt('/login')
  fill('Email', 'taylor@example.com')
  fill('Password', 'a-long-test-passphrase')
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }))
  await screen.findByText('Coaching')
  open('Coaching')
  fireEvent.click(screen.getByRole('button', { name: 'Cancel appointment' }))
  expect(screen.getByText(/Payments are not refunded/)).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Yes, cancel it' }))
  expect(await screen.findByText('Chat')).toBeInTheDocument()
  expect(screen.queryByText('Coaching')).not.toBeInTheDocument()
  expect(screen.queryByText('Cancelled')).not.toBeInTheDocument()
  expect(
    fetch.mock.calls.some(([url, o]) => url === '/api/appointments/7/' && o.method === 'DELETE'),
  ).toBe(true)
})

test('too close to the start, a client is told it cannot be cancelled online', async () => {
  await logIn([
    {
      id: 1,
      service: 'Soon',
      starts_at: new Date(Date.now() + 3600000).toISOString(),
      ends_at: new Date(Date.now() + 5400000).toISOString(),
      status: 'booked',
      video_url: null,
      can_change: false,
    },
  ])
  await screen.findByText('Soon')
  open('Soon')
  expect(screen.queryByRole('button', { name: 'Cancel appointment' })).not.toBeInTheDocument()
  expect(screen.getByText(/too close to the start/)).toBeInTheDocument()
})

test('the owner records a finished visit, which then leaves the list', async () => {
  const fetch = routeFetch({
    '/api/auth/login/': { token: 'abc', must_change_password: false, is_owner: true },
    '/api/appointments/': {
      time_zone: 'America/New_York',
      is_owner: true,
      appointments: [
        {
          id: 9,
          service: 'Done chat',
          starts_at: ago(3600000),
          ends_at: ago(1800000),
          status: 'booked',
          video_url: null,
          can_change: false,
          can_close: true,
          client: { name: 'Ada Lee', email: 'ada@example.com', phone: '' },
          note: '',
        },
      ],
    },
    '/api/appointments/9/': { id: 9, status: 'completed' },
  })
  renderAt('/login')
  fill('Email', 'boss@example.com')
  fill('Password', 'a-long-test-passphrase')
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }))
  expect(await screen.findByText('Ended · record the outcome')).toBeInTheDocument()
  open('Done chat')
  fireEvent.click(screen.getByRole('button', { name: 'Mark completed' }))
  expect(await screen.findByText('No upcoming appointments.')).toBeInTheDocument()
  const call = fetch.mock.calls.find(
    ([url, o]) => url === '/api/appointments/9/' && o.method === 'PATCH',
  )
  expect(JSON.parse(call[1].body)).toEqual({ outcome: 'completed' })
})

test('a client reschedules: pick a day and a time with room, confirm, and the list reloads', async () => {
  const day = 24 * 60 * 60 * 1000
  const openDay = new Date(Date.now() + 5 * day)
  const appointments = [
    {
      id: 5,
      service: 'Chat',
      starts_at: new Date(Date.now() + 3 * day).toISOString(),
      ends_at: new Date(Date.now() + 3 * day + 1800000).toISOString(),
      status: 'booked',
      video_url: null,
      can_change: true,
      client: { name: 'Taylor Reed', email: 'taylor@example.com', phone: '' },
      note: '',
    },
  ]
  const fetch = routeFetch({
    '/api/auth/login/': { token: 'abc', must_change_password: false },
    '/api/appointments/': { time_zone: 'America/New_York', appointments },
    '/api/services/': [],
    '/api/availability/': {
      time_zone: 'America/New_York',
      days: {
        [dateKey(openDay)]: [
          { time: '09:00', free_minutes: 60 },
          { time: '10:00', free_minutes: 15 }, // too short for a 30 minute visit
        ],
      },
    },
    '/api/appointments/5/': { id: 5, status: 'booked' },
  })
  renderAt('/login')
  fill('Email', 'taylor@example.com')
  fill('Password', 'a-long-test-passphrase')
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }))
  await screen.findByText('Chat')
  open('Chat')
  // The client sees what they filled in to book.
  expect(screen.getByText('Taylor Reed')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Reschedule' }))

  await screen.findByText('Choose a day to see the times available.')
  if (openDay.getMonth() !== new Date().getMonth()) {
    fireEvent.click(screen.getByRole('button', { name: 'Next month' }))
  }
  fireEvent.click(
    screen.getByRole('button', {
      name: `${openDay.toLocaleDateString('en-US', { weekday: 'long' })}, ${openDay.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`,
    }),
  )
  expect(screen.queryByRole('button', { name: '10:00 am' })).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Confirm new time' })).toBeDisabled()
  fireEvent.click(screen.getByRole('button', { name: '9:00 am' }))
  fireEvent.click(screen.getByRole('button', { name: 'Confirm new time' }))

  await screen.findByRole('heading', { name: 'Your appointments' })
  const call = fetch.mock.calls.find(
    ([url, o]) => url === '/api/appointments/5/' && o.method === 'PATCH',
  )
  expect(JSON.parse(call[1].body)).toEqual({ date: dateKey(openDay), time: '09:00' })
  expect(fetch.mock.calls.filter(([url]) => url === '/api/appointments/').length).toBe(2)
})

test('navigation is the same on every screen: Back on the left, the main action on the right', async () => {
  const day = 24 * 60 * 60 * 1000
  await logIn([
    {
      id: 1,
      service: 'Chat',
      starts_at: new Date(Date.now() + 2 * day).toISOString(),
      ends_at: new Date(Date.now() + 2 * day + 1800000).toISOString(),
      status: 'booked',
      video_url: 'http://localhost:5173/meet/c-room',
      can_change: true,
      client: { name: 'Taylor Reed', email: 'taylor@example.com', phone: '' },
      note: '',
    },
  ])
  await screen.findByText('Chat')
  const nav = () => screen.getByRole('navigation', { name: 'Actions' })
  const labels = () => [...nav().children].map((el) => el.textContent)
  expect(labels()).toEqual(['Your accountSign out', 'Schedule a visit'])
  open('Chat')
  expect(labels()).toEqual(['Back', 'Join video meeting'])
  fireEvent.click(screen.getByRole('button', { name: 'Reschedule' }))
  expect(labels()).toEqual(['Back', 'Confirm new time'])
})

test('an attended visit says how long the call was', async () => {
  const at = (offset) => new Date(Date.now() + offset).toISOString()
  await logIn([
    {
      id: 1,
      service: 'Chat',
      starts_at: at(-60000),
      ends_at: at(1800000),
      status: 'attended',
      call_minutes: 2,
      video_url: null,
    },
  ])
  await screen.findByText('Chat')
  open('Chat')
  expect(screen.getByRole('status')).toHaveTextContent('Attended · 2 min')
})

test('the owner can confirm or correct an automatic no-show', async () => {
  const fetch = routeFetch({
    '/api/auth/login/': { token: 'abc', must_change_password: false, is_owner: true },
    '/api/appointments/': {
      time_zone: 'America/New_York',
      is_owner: true,
      appointments: [
        {
          id: 3,
          service: 'Missed chat',
          starts_at: ago(3600000),
          ends_at: ago(1800000),
          status: 'no_show',
          video_url: null,
          can_change: false,
          can_close: true,
          needs_review: true,
          client: { name: 'Ada Lee', email: 'ada@example.com', phone: '' },
          note: '',
        },
      ],
    },
    '/api/appointments/3/': { id: 3, status: 'attended' },
  })
  renderAt('/login')
  fill('Email', 'boss@example.com')
  fill('Password', 'a-long-test-passphrase')
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }))
  expect(await screen.findByText('No-show · please check')).toBeInTheDocument()
  open('Missed chat')
  expect(screen.getByRole('button', { name: 'Looks right' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Mark no-show' })).not.toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Mark attended' }))
  expect(await screen.findByText('No upcoming appointments.')).toBeInTheDocument()
  const call = fetch.mock.calls.find(
    ([url, o]) => url === '/api/appointments/3/' && o.method === 'PATCH',
  )
  expect(JSON.parse(call[1].body)).toEqual({ outcome: 'attended' })
})
