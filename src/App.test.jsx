import { fireEvent, render, screen, waitFor } from '@testing-library/react'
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

test('home page shows the brand and profile photo', () => {
  renderAt('/')
  expect(screen.getByText('Resilient Leaders')).toBeInTheDocument()
  expect(screen.getByRole('img', { name: 'Ryan McCollum' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { level: 1, name: 'Ryan McCollum, MDiv' })).toBeInTheDocument()
})

test('contact details can be tapped to call or email', () => {
  renderAt('/')
  expect(screen.getByRole('link', { name: '407 457 2509' })).toHaveAttribute(
    'href',
    'tel:+14074572509',
  )
  expect(screen.getByRole('link', { name: 'ryan@focusedpathways.com' })).toHaveAttribute(
    'href',
    'mailto:ryan@focusedpathways.com',
  )
  expect(
    screen.getByRole('link', { name: 'focusedpathways.com/network/ryan-mccollum' }),
  ).toHaveAttribute('href', 'https://focusedpathways.com/network/ryan-mccollum')
})

test('card actions save the contact and open the login page', () => {
  renderAt('/')
  const save = screen.getByRole('link', { name: 'Save to contacts' })
  expect(save).toHaveAttribute('download', 'Ryan-McCollum.vcf')
  const file = decodeURIComponent(save.getAttribute('href'))
  expect(file).toContain('FN:Ryan McCollum\\, MDiv')
  expect(file).toContain('TEL;TYPE=WORK,VOICE:+14074572509')

  fireEvent.click(screen.getByRole('link', { name: 'Join call / Log in' }))
  expect(screen.getByRole('heading', { name: 'Log in' })).toBeInTheDocument()
})

test('the saved contact includes the photo, card link and profile link', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      ok: true,
      blob: async () => new Blob(['photo'], { type: 'image/jpeg' }),
    }),
  )
  renderAt('/')
  const save = screen.getByRole('link', { name: 'Save to contacts' })

  await waitFor(() =>
    expect(decodeURIComponent(save.getAttribute('href'))).toContain('PHOTO;ENCODING=b;TYPE=JPEG:'),
  )
  const file = decodeURIComponent(save.getAttribute('href'))
  expect(file).toContain(`item1.URL:${window.location.href}`)
  expect(file).toContain('item2.URL:https://focusedpathways.com/network/ryan-mccollum')
})

test('share card copies the link when there is no share sheet', async () => {
  const writeText = vi.fn().mockResolvedValue()
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  renderAt('/')
  expect(screen.getByText('© 2027 by Focused Pathways®')).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Share card' }))

  expect(await screen.findByText('Link copied')).toBeInTheDocument()
  expect(writeText).toHaveBeenCalledWith(window.location.href)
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
  const fetch = mockApi({ token: 'abc' })
  renderAt('/login')
  fill('Email or username', 'sam')
  fill('Password', 'a-long-test-passphrase')
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }))

  expect(await screen.findByText('Resilient Leaders')).toBeInTheDocument()
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({
    username: 'sam',
    password: 'a-long-test-passphrase',
  })
})

test('login shows the error from the API', async () => {
  mockApi({ non_field_errors: ['Unable to log in with provided credentials.'] }, false, 400)
  renderAt('/login')
  fill('Email or username', 'sam')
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

test('schedule page shows the card with a calendar and times for a chosen day', () => {
  renderAt('/schedule')
  expect(screen.getByRole('img', { name: 'Ryan McCollum' })).toBeInTheDocument()
  const continueButton = screen.getByRole('button', { name: 'Continue' })
  expect(continueButton).toBeDisabled()

  const days = screen.getAllByRole('button').filter((b) => b.className.includes('calendar-day'))
  fireEvent.click(days.find((day) => !day.disabled))
  fireEvent.click(screen.getAllByRole('button', { name: /^\d+:00 [ap]m$/ })[0])
  expect(continueButton).toBeEnabled()
})

test('schedule continues to choosing a session, and Change time goes back', () => {
  renderAt('/schedule')
  const days = screen.getAllByRole('button').filter((b) => b.className.includes('calendar-day'))
  fireEvent.click(days.find((day) => !day.disabled))
  fireEvent.click(screen.getAllByRole('button', { name: /^\d+:00 [ap]m$/ })[0])
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }))

  expect(screen.getByText('Choose a session')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled()
  fireEvent.click(screen.getByRole('button', { name: /Discovery call/ }))
  expect(screen.getByRole('button', { name: 'Continue' })).toBeEnabled()

  fireEvent.click(screen.getByRole('button', { name: 'Change time' }))
  expect(screen.getByRole('link', { name: 'Back to card' })).toBeInTheDocument()
})

test('schedule a visit on the home card opens the schedule page', () => {
  renderAt('/')
  expect(screen.getByRole('link', { name: 'Schedule a visit' })).toHaveAttribute(
    'href',
    '/schedule',
  )
})

test('schedule collects details and shows a review', () => {
  renderAt('/schedule')
  const days = screen.getAllByRole('button').filter((b) => b.className.includes('calendar-day'))
  fireEvent.click(days.find((day) => !day.disabled))
  fireEvent.click(screen.getAllByRole('button', { name: /^\d+:00 [ap]m$/ })[0])
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
  fireEvent.click(screen.getByRole('button', { name: /Resilience coaching/ }))
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }))

  const next = screen.getByRole('button', { name: 'Continue' })
  expect(next).toBeDisabled()
  fill('First name', 'Taylor')
  fill('Last name', 'Reed')
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'not-an-email' } })
  expect(next).toBeDisabled()
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'taylor@example.com' } })
  expect(next).toBeEnabled()
  fireEvent.click(next)

  expect(screen.getByText('Review')).toBeInTheDocument()
  expect(screen.getByText('taylor@example.com')).toBeInTheDocument()
  expect(screen.getByText('$150')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Continue to payment' })).toBeEnabled()
})

test('a free session is confirmed rather than sent to payment', () => {
  renderAt('/schedule')
  const days = screen.getAllByRole('button').filter((b) => b.className.includes('calendar-day'))
  fireEvent.click(days.find((day) => !day.disabled))
  fireEvent.click(screen.getAllByRole('button', { name: /^\d+:00 [ap]m$/ })[0])
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
  fireEvent.click(screen.getByRole('button', { name: /Discovery call/ }))
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
  fill('First name', 'Taylor')
  fill('Last name', 'Reed')
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'taylor@example.com' } })
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }))

  expect(screen.getByText('No charge')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Confirm booking' })).toBeInTheDocument()
})

test('login with a one-time password goes to choose a new one', async () => {
  mockApi({ token: 'abc', must_change_password: true })
  renderAt('/login')
  fill('Email or username', 'taylor@example.com')
  fill('Password', 'ABCDEFGHJK')
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }))

  expect(await screen.findByRole('heading', { name: 'Choose your password' })).toBeInTheDocument()
})

const walkToReview = (sessionName) => {
  renderAt('/schedule')
  const days = screen.getAllByRole('button').filter((b) => b.className.includes('calendar-day'))
  fireEvent.click(days.find((day) => !day.disabled))
  fireEvent.click(screen.getAllByRole('button', { name: /^\d+:00 [ap]m$/ })[0])
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
  fireEvent.click(screen.getByRole('button', { name: sessionName }))
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
  fill('First name', 'Taylor')
  fill('Last name', 'Reed')
  fill('Email', 'taylor@example.com')
  fireEvent.click(screen.getByRole('button', { name: 'Continue' }))
}

test('confirming a free session sends the booking and shows the confirmation', async () => {
  const fetch = mockApi({ id: 7, starts_at: '2026-12-16T14:00:00Z' }, true, 201)
  walkToReview(/Discovery call/)
  fireEvent.click(screen.getByRole('button', { name: 'Confirm booking' }))

  expect(await screen.findByText('You are booked')).toBeInTheDocument()
  const calendar = screen.getByRole('link', { name: 'Add to calendar' })
  expect(calendar).toHaveAttribute('download', 'Discovery-call.ics')
  const ics = decodeURIComponent(calendar.getAttribute('href').split(',')[1])
  expect(ics).toContain('BEGIN:VEVENT')
  expect(ics).toContain('SUMMARY:Discovery call with Ryan McCollum')
  expect(ics).toContain('DTSTART:20261216T140000Z')
  expect(ics).toContain('DTEND:20261216T143000Z') // Discovery call is 30 minutes
  expect(fetch.mock.calls[0][0]).toBe('/api/bookings/')
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toMatchObject({
    first_name: 'Taylor',
    last_name: 'Reed',
    email: 'taylor@example.com',
    service: 'discovery',
  })
})

test('a time that was just taken shows the message and stays on the review', async () => {
  mockApi({ detail: 'That time was just taken. Please choose another.' }, false, 409)
  walkToReview(/Discovery call/)
  fireEvent.click(screen.getByRole('button', { name: 'Confirm booking' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('That time was just taken')
  expect(screen.getByRole('button', { name: 'Confirm booking' })).toBeEnabled()
})

test('a priced session does not book until payment exists', () => {
  const fetch = mockApi({})
  walkToReview(/Resilience coaching/)
  fireEvent.click(screen.getByRole('button', { name: 'Continue to payment' }))
  expect(fetch).not.toHaveBeenCalled()
})
