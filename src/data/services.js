// Stand-in for the professional's services (appointment types).
// Replaced by the backend once service management is built.
// `price` is left out for services with no cost.
export const services = [
  {
    id: 'discovery',
    title: 'Discovery call',
    description: 'A short first conversation to see how we can work together.',
    minutes: 30,
  },
  {
    id: 'coaching',
    title: 'Resilience coaching',
    description: 'One-to-one support for the pressures of supporting others.',
    minutes: 60,
    price: 150,
  },
  {
    id: 'consult',
    title: 'Leadership consult',
    description: 'Practical guidance on a team or leadership challenge.',
    minutes: 45,
    price: 120,
  },
]

export const durationLabel = (minutes) => `${minutes} min`
export const priceLabel = (price) => `$${price}`
