import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { expect, test, vi } from 'vitest'
import App from '../../App.jsx'
import AuthProvider from '../../auth/AuthProvider.jsx'
import { routeFetch } from '../../test/api.js'
import { dateKey } from '../../utils/format.js'

// The real bot check needs Cloudflare. Here it just hands over a proof straight away.
vi.mock('../../components/Turnstile/Turnstile.jsx', async () => {
  const { useEffect } = await import('react')
  return {
    default: function Turnstile({ onToken }) {
      useEffect(() => onToken('test-proof'), [onToken])
      return null
    },
  }
})

// Stripe's card form is an iframe from stripe.com. Here a plain field stands in, and `pay`
// decides what Stripe answers when the card is submitted.
const pay = vi.fn()
vi.mock('@stripe/stripe-js', () => ({ loadStripe: vi.fn(async () => ({})) }))
vi.mock('@stripe/react-stripe-js', () => ({
  Elements: ({ children }) => children,
  PaymentElement: () => <input aria-label="Card number" />,
  useStripe: () => ({ confirmPayment: pay }),
  useElements: () => ({}),
}))

const services = [
  {
    id: 'discovery',
    title: 'Discovery call',
    description: 'A short first conversation.',
    minutes: 30,
    price_cents: null,
  },
  {
    id: 'coaching',
    title: 'Resilience coaching',
    description: 'One-to-one support.',
    minutes: 60,
    price_cents: 15000,
  },
]

// Open days, starting a few days ahead: 9:00 has an hour free, 10:00 only half an hour.
const daysAhead = 3
const openDay = new Date()
openDay.setDate(openDay.getDate() + daysAhead)
const availability = {
  time_zone: 'America/New_York',
  days: {
    [dateKey(openDay)]: [
      { time: '09:00', free_minutes: 60 },
      { time: '10:00', free_minutes: 30 },
    ],
  },
}

const serve = (extra = {}) =>
  routeFetch({
    '/api/services/': services,
    '/api/availability/': availability,
    '/api/appointments/': { body: { id: 7, starts_at: '2026-12-16T14:00:00Z' }, status: 201 },
    ...extra,
  })

const renderSchedule = () =>
  render(
    <MemoryRouter initialEntries={['/schedule']}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  )

const click = (name) => fireEvent.click(screen.getByRole('button', { name }))
const fill = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } })

async function chooseDay() {
  await screen.findByText('Choose a day to see the times available.')
  if (openDay.getMonth() !== new Date().getMonth()) click('Next month')
  fireEvent.click(
    screen.getByRole('button', {
      name: `${openDay.toLocaleDateString('en-US', { weekday: 'long' })}, ${openDay.toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`,
    }),
  )
}

async function walkToReview(session, time = '9:00 am') {
  renderSchedule()
  await chooseDay()
  click(time)
  click('Continue')
  click(session)
  click('Continue')
  fill('First name', 'Taylor')
  fill('Last name', 'Reed')
  fill('Email', 'taylor@example.com')
  click('Continue')
}

test('the calendar offers only the days the server says are open', async () => {
  serve()
  renderSchedule()
  await screen.findByText('Choose a day to see the times available.')
  const open = screen
    .getAllByRole('button')
    .filter((b) => b.className.includes('calendar-day') && !b.disabled)
  expect(open).toHaveLength(1)
})

test('choosing a day lists its times, in the professional time zone', async () => {
  serve()
  renderSchedule()
  await chooseDay()
  expect(screen.getByRole('button', { name: '9:00 am' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '10:00 am' })).toBeInTheDocument()
  expect(screen.getByText(/· E[SD]T$/)).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled()
  click('9:00 am')
  expect(screen.getByRole('button', { name: 'Continue' })).toBeEnabled()
})

test('a failed load shows a message', async () => {
  routeFetch({})
  renderSchedule()
  expect(await screen.findByRole('alert')).toHaveTextContent('could not load')
})

test('a session too long for the chosen time is switched off', async () => {
  serve()
  renderSchedule()
  await chooseDay()
  click('10:00 am') // only 30 minutes free
  click('Continue')
  expect(screen.getByRole('button', { name: /Resilience coaching/ })).toBeDisabled()
  expect(screen.getByText(/Too long for this time/)).toBeInTheDocument()
  expect(screen.getByRole('button', { name: /Discovery call/ })).toBeEnabled()
})

test('Change time goes back, and a session chosen for another time is dropped', async () => {
  serve()
  renderSchedule()
  await chooseDay()
  click('9:00 am')
  click('Continue')
  click(/Resilience coaching/)
  expect(screen.getByRole('button', { name: 'Continue' })).toBeEnabled()
  click('Change time')
  expect(screen.getByRole('link', { name: 'Back to card' })).toBeInTheDocument()
  click('10:00 am')
  click('Continue')
  expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled()
})

test('details need a first name, last name and a plausible email', async () => {
  serve()
  renderSchedule()
  await chooseDay()
  click('9:00 am')
  click('Continue')
  click(/Discovery call/)
  click('Continue')

  const next = screen.getByRole('button', { name: 'Continue' })
  expect(next).toBeDisabled()
  fill('First name', 'Taylor')
  fill('Last name', 'Reed')
  fill('Email', 'not-an-email')
  expect(next).toBeDisabled()
  fill('Email', 'taylor@example.com')
  expect(next).toBeEnabled()
})

test('confirming a free session sends the booking with the bot check proof', async () => {
  const fetch = serve()
  await walkToReview(/Discovery call/)
  expect(screen.getByText('No charge')).toBeInTheDocument()
  click('Confirm booking')

  expect(await screen.findByText('You are booked')).toBeInTheDocument()
  const call = fetch.mock.calls.find(([url]) => url === '/api/appointments/')
  expect(JSON.parse(call[1].body)).toMatchObject({
    first_name: 'Taylor',
    last_name: 'Reed',
    email: 'taylor@example.com',
    service: 'discovery',
    date: dateKey(openDay),
    time: '09:00',
    turnstile_token: 'test-proof',
  })

  const calendar = screen.getByRole('link', { name: 'Add to calendar' })
  expect(calendar).toHaveAttribute('download', 'Discovery-call.ics')
  const ics = decodeURIComponent(calendar.getAttribute('href').split(',')[1])
  expect(ics).toContain('SUMMARY:Discovery call with Your Name')
  expect(ics).toContain('DTSTART:20261216T140000Z')
  expect(ics).toContain('DTEND:20261216T143000Z')
  expect(screen.getByText('First booking? Check your email.')).toBeInTheDocument()
})

test('the calendar file puts the video link in the location', async () => {
  serve({
    '/api/appointments/': {
      body: {
        id: 7,
        starts_at: '2026-12-16T14:00:00Z',
        video_url: 'https://example.com/meet/c-abc',
      },
      status: 201,
    },
  })
  await walkToReview(/Discovery call/)
  click('Confirm booking')
  const calendar = await screen.findByRole('link', { name: 'Add to calendar' })
  const ics = decodeURIComponent(calendar.getAttribute('href').split(',')[1])
  expect(ics).toContain('LOCATION:https://example.com/meet/c-abc')
  expect(ics).toContain('URL:https://example.com/meet/c-abc')
  expect(ics).toContain('Join the video meeting: https://example.com/meet/c-abc')
})

test('a time that was just taken shows the message, and the times are loaded again', async () => {
  const fetch = serve({
    '/api/appointments/': {
      body: { detail: 'That time was just taken. Please choose another.' },
      status: 409,
    },
  })
  await walkToReview(/Discovery call/)
  const loadsBefore = fetch.mock.calls.filter(([url]) => url === '/api/availability/').length
  click('Confirm booking')

  expect(await screen.findByRole('alert')).toHaveTextContent('That time was just taken')
  // The bot check starts again, and the button comes back once it has a new proof.
  await waitFor(() => expect(screen.getByRole('button', { name: 'Confirm booking' })).toBeEnabled())
  await waitFor(() =>
    expect(fetch.mock.calls.filter(([url]) => url === '/api/availability/').length).toBe(
      loadsBefore + 1,
    ),
  )
})

const held = {
  body: {
    id: 9,
    starts_at: '2026-12-16T14:00:00Z',
    requires_payment: true,
    client_secret: 'pi_1_secret_x',
  },
  status: 201,
}

test('a priced session is held, then paid for on its own step, then booked', async () => {
  vi.stubEnv('VITE_STRIPE_PUBLISHABLE_KEY', 'pk_test_x')
  pay.mockResolvedValue({ paymentIntent: { status: 'succeeded' } })
  const fetch = serve({
    '/api/appointments/': held,
    '/api/appointments/9/payment/': { id: 9, starts_at: '2026-12-16T14:00:00Z' },
  })
  await walkToReview(/Resilience coaching/)
  expect(screen.getByText('$150')).toBeInTheDocument()
  click('Continue to payment')

  expect(await screen.findByRole('region', { name: 'Payment' })).toBeInTheDocument()
  expect(screen.getByLabelText('Card number')).toBeInTheDocument()
  expect(screen.getByText(/Payments are non-refundable/)).toBeInTheDocument()
  // Nothing is booked for good yet; the server only holds the time.
  expect(fetch.mock.calls.some(([url]) => url === '/api/appointments/9/payment/')).toBe(false)

  click('Pay $150')
  expect(await screen.findByText('You are booked')).toBeInTheDocument()
  expect(pay).toHaveBeenCalledWith(expect.objectContaining({ redirect: 'if_required' }))
  expect(fetch.mock.calls.some(([url]) => url === '/api/appointments/9/payment/')).toBe(true)
  expect(screen.getByText(/Payment received/)).toBeInTheDocument()
  vi.unstubAllEnvs()
})

test('a declined card shows the reason and can be tried again', async () => {
  vi.stubEnv('VITE_STRIPE_PUBLISHABLE_KEY', 'pk_test_x')
  pay.mockResolvedValue({ error: { message: 'Your card was declined.' } })
  const fetch = serve({ '/api/appointments/': held })
  await walkToReview(/Resilience coaching/)
  click('Continue to payment')
  await screen.findByRole('region', { name: 'Payment' })

  click('Pay $150')
  expect(await screen.findByRole('alert')).toHaveTextContent('Your card was declined.')
  await waitFor(() => expect(screen.getByRole('button', { name: 'Pay $150' })).toBeEnabled())
  expect(fetch.mock.calls.some(([url]) => url === '/api/appointments/9/payment/')).toBe(false)
  vi.unstubAllEnvs()
})

test('paying too late keeps the payment and offers only Done', async () => {
  vi.stubEnv('VITE_STRIPE_PUBLISHABLE_KEY', 'pk_test_x')
  pay.mockResolvedValue({ paymentIntent: { status: 'succeeded' } })
  serve({
    '/api/appointments/': held,
    '/api/appointments/9/payment/': {
      body: { code: 'time_lost', detail: 'Your payment is safe: we will email you a new time.' },
      status: 409,
    },
  })
  await walkToReview(/Resilience coaching/)
  click('Continue to payment')
  await screen.findByRole('region', { name: 'Payment' })
  click('Pay $150')
  expect(await screen.findByRole('alert')).toHaveTextContent('Your payment is safe')
  // Paying again or going back would charge twice, so only Done is left.
  expect(screen.queryByRole('button', { name: 'Pay $150' })).not.toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Change details' })).not.toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Done' })).toBeInTheDocument()
  vi.unstubAllEnvs()
})

test('without a Stripe key the payment step says it is not set up', async () => {
  vi.stubEnv('VITE_STRIPE_PUBLISHABLE_KEY', '')
  serve({ '/api/appointments/': held })
  await walkToReview(/Resilience coaching/)
  click('Continue to payment')
  expect(await screen.findByRole('alert')).toHaveTextContent('not set up')
  vi.unstubAllEnvs()
})
