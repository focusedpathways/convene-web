// An example business, as the server answers for /api/profile/ and /api/brand/. Made up for
// tests; nothing here belongs to a real business.
export const cardRoutes = {
  '/api/profile/': {
    first_name: 'Rae',
    last_name: 'Lee',
    suffix: 'PhD',
    title: 'Coach',
    organization: 'Lee Coaching',
    description: 'I help people.',
    email: 'rae@example.com',
    profile_url: 'https://example.com/rae',
    phones: [{ label: 'Direct', display: '407 555 0100', number: '+14075550100' }],
    photo: '/api/media/profile/rae.jpg',
  },
  '/api/brand/': {
    eyebrow: 'Studio of',
    name: 'Lee Coaching™',
    tagline: 'A Rae Lee Company®',
    logo: '/api/media/brand/logo.png',
    hero: '',
  },
}
