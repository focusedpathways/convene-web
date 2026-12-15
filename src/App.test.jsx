import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { expect, test, vi } from 'vitest'
import App from './App.jsx'
import AuthProvider from './auth/AuthProvider.jsx'
import BrandProvider from './brand/BrandProvider.jsx'
import ProfileProvider from './profile/ProfileProvider.jsx'
import { routeFetch } from './test/api.js'
import { cardRoutes } from './test/card.js'

// Most tests need only the app and the login state.
const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  )

// The card tests also load the business's profile and brand from the server.
const renderCard = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <BrandProvider>
          <ProfileProvider>
            <App />
          </ProfileProvider>
        </BrandProvider>
      </AuthProvider>
    </MemoryRouter>,
  )

test('home page shows the business brand and profile photo', async () => {
  routeFetch(cardRoutes)
  renderCard('/')
  expect(await screen.findByText('Lee Coaching')).toBeInTheDocument()
  expect(screen.getByRole('img', { name: 'Rae Lee' })).toHaveAttribute(
    'src',
    '/api/media/profile/rae.jpg',
  )
  expect(screen.getByRole('heading', { level: 1, name: 'Rae Lee, PhD' })).toBeInTheDocument()
})

test('the business name is set larger when it is short and smaller when it is long', async () => {
  routeFetch({
    ...cardRoutes,
    '/api/brand/': { ...cardRoutes['/api/brand/'], name: 'Lee Coaching™' },
  })
  const { unmount } = renderCard('/')
  // jsdom does not understand cqw, so read the style text itself.
  expect((await screen.findByText('Lee Coaching')).getAttribute('style')).toContain('6.4cqw')
  unmount()

  routeFetch({
    ...cardRoutes,
    '/api/brand/': {
      ...cardRoutes['/api/brand/'],
      name: 'Institute for Resilient Leaders™ Focused Pathways®',
    },
  })
  renderCard('/')
  expect(
    (await screen.findByText(/Institute for Resilient Leaders/)).getAttribute('style'),
  ).toContain('4.3cqw')
})

test('a business that has set nothing shows the neutral card', () => {
  renderCard('/')
  expect(screen.getByText('Your Business')).toBeInTheDocument()
  expect(screen.queryByText(/Resilient Leaders/)).not.toBeInTheDocument()
})

test('contact details can be tapped to call or email', async () => {
  routeFetch(cardRoutes)
  renderCard('/')
  expect(await screen.findByRole('link', { name: '407 555 0100' })).toHaveAttribute(
    'href',
    'tel:+14075550100',
  )
  expect(screen.getByRole('link', { name: 'rae@example.com' })).toHaveAttribute(
    'href',
    'mailto:rae@example.com',
  )
  expect(screen.getByRole('link', { name: 'example.com/rae' })).toHaveAttribute(
    'href',
    'https://example.com/rae',
  )
})

test('card actions save the contact and open the login page', async () => {
  routeFetch(cardRoutes)
  renderCard('/')
  await screen.findByText('Lee Coaching')
  const save = screen.getByRole('link', { name: 'Save to contacts' })
  expect(save).toHaveAttribute('download', 'Rae-Lee.vcf')
  const file = decodeURIComponent(save.getAttribute('href'))
  expect(file).toContain('FN:Rae Lee\\, PhD')
  expect(file).toContain('TEL;TYPE=WORK,VOICE:+14075550100')
  expect(file).toContain('ORG:Lee Coaching')

  fireEvent.click(screen.getByRole('link', { name: 'Join call / Log in' }))
  expect(screen.getByRole('heading', { name: 'Log in' })).toBeInTheDocument()
})

test('the saved contact includes the photo, card link and profile link', async () => {
  const server = routeFetch(cardRoutes)
  server.mockImplementation(async (url) =>
    url.startsWith('/api/media/')
      ? { ok: true, blob: async () => new Blob(['photo'], { type: 'image/jpeg' }) }
      : { ok: true, status: 200, json: async () => cardRoutes[url] },
  )
  renderCard('/')
  const save = await screen.findByRole('link', { name: 'Save to contacts' })

  await waitFor(() =>
    expect(decodeURIComponent(save.getAttribute('href'))).toContain('PHOTO;ENCODING=b;TYPE=JPEG:'),
  )
  const file = decodeURIComponent(save.getAttribute('href'))
  expect(file).toContain(`item1.URL:${window.location.href}`)
  expect(file).toContain('item2.URL:https://example.com/rae')
})

test('share card copies the link when there is no share sheet', async () => {
  routeFetch(cardRoutes)
  const writeText = vi.fn().mockResolvedValue()
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  renderCard('/')
  expect(await screen.findByText('© 2027 by Focused Pathways®')).toBeInTheDocument()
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

test('login sends the credentials and goes to the appointments page', async () => {
  const fetch = routeFetch({
    '/api/auth/login/': { token: 'abc', must_change_password: false },
    '/api/appointments/': { time_zone: 'America/New_York', appointments: [] },
  })
  renderAt('/login')
  fill('Email', 'sam')
  fill('Password', 'a-long-test-passphrase')
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }))

  expect(await screen.findByRole('heading', { name: 'Your appointments' })).toBeInTheDocument()
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({
    username: 'sam',
    password: 'a-long-test-passphrase',
  })
  await waitFor(() => expect(fetch.mock.calls[1][1].headers.Authorization).toBe('Token abc'))
})

test('log in and sign up have Back to the card on the left and the main button on the right', () => {
  for (const [path, main] of [
    ['/login', 'Log in'],
    ['/signup', 'Sign up'],
  ]) {
    const { unmount } = renderAt(path)
    expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('button', { name: main })).toBeInTheDocument()
    unmount()
  }
})

test('login shows the error from the API', async () => {
  mockApi({ non_field_errors: ['Unable to log in with provided credentials.'] }, false, 400)
  renderAt('/login')
  fill('Email', 'sam')
  fill('Password', 'wrong')
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }))

  expect(await screen.findByRole('alert')).toHaveTextContent('Unable to log in')
})

test('signup blocks mismatched passwords without calling the API', () => {
  const fetch = mockApi({})
  renderAt('/signup')
  fill('First name', 'Sam')
  fill('Last name', 'Rivera')
  fill('Email', 'sam@example.com')
  fill('Password', 'a-long-test-passphrase')
  fill('Confirm password', 'something-else')
  fireEvent.click(screen.getByRole('button', { name: 'Sign up' }))

  expect(screen.getByRole('alert')).toHaveTextContent('Passwords do not match.')
  expect(fetch).not.toHaveBeenCalled()
})

test('signup sends first and last name and the email, with no separate username', async () => {
  const fetch = routeFetch({ '/api/auth/signup/': { body: { token: 'abc' }, status: 201 } })
  renderAt('/signup')
  expect(screen.queryByLabelText('Username')).not.toBeInTheDocument()
  fill('First name', 'Sam')
  fill('Last name', 'Rivera')
  fill('Email', 'sam@example.com')
  fill('Password', 'a-long-test-passphrase')
  fill('Confirm password', 'a-long-test-passphrase')
  fireEvent.click(screen.getByRole('button', { name: 'Sign up' }))

  await waitFor(() => expect(fetch).toHaveBeenCalled())
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({
    first_name: 'Sam',
    last_name: 'Rivera',
    email: 'sam@example.com',
    password: 'a-long-test-passphrase',
  })
})

test('log in and sign up are the card, each linking to the other', () => {
  const { container, unmount } = renderAt('/login')
  // The same shell as the home and scheduling pages, not the plain page layout.
  expect(container.querySelector('.card')).toBeInTheDocument()
  expect(screen.getByRole('heading', { level: 1, name: 'Log in' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Sign up' })).toHaveAttribute('href', '/signup')
  expect(screen.getByRole('link', { name: 'Forgot your password?' })).toBeInTheDocument()
  unmount()

  const signup = renderAt('/signup')
  expect(signup.container.querySelector('.card')).toBeInTheDocument()
  expect(screen.getByRole('heading', { level: 1, name: 'Sign up' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Log in' })).toHaveAttribute('href', '/login')
})

test('help explains booking, payment and video meetings', () => {
  renderAt('/help')
  expect(screen.getByRole('heading', { name: 'Book a visit' })).toBeInTheDocument()
  expect(screen.getAllByText(/non-refundable/).length).toBeGreaterThan(0)
  expect(screen.getAllByText(/video meeting/i).length).toBeGreaterThan(0)
  expect(screen.getByText('More than one owner')).toBeInTheDocument()
})

test('help page is reachable at /help', () => {
  renderAt('/help')
  expect(screen.getByRole('heading', { level: 1, name: 'Help' })).toBeInTheDocument()
})

test('schedule a visit on the home card opens the schedule page', () => {
  renderAt('/')
  expect(screen.getByRole('link', { name: 'Schedule a visit' })).toHaveAttribute(
    'href',
    '/schedule',
  )
})
