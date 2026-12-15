import { profile as standard } from '../data/profile.js'

// The person on the landing card. Anyone can read it; only the owner can change it.
// The server's names become the card's names; the first phone gets the phone icon, the next the
// building icon; no picture means the standard one.
export function fromServer(data) {
  return {
    firstName: data.first_name,
    lastName: data.last_name,
    suffix: data.suffix,
    title: data.title,
    organization: data.organization,
    description: data.description,
    email: data.email,
    profileUrl: data.profile_url,
    phones: data.phones.map((phone, index) => ({
      label: phone.label,
      display: phone.display,
      number: phone.number,
      icon: index === 0 ? 'phone' : 'building',
    })),
    photo: data.photo || standard.photo,
    hasPhoto: Boolean(data.photo),
  }
}

async function call(path, { token, method = 'GET', body, form } = {}) {
  const headers = token ? { Authorization: `Token ${token}` } : {}
  if (body) headers['Content-Type'] = 'application/json'
  const response = await fetch(path, {
    method,
    headers,
    body: form ?? (body && JSON.stringify(body)),
  }).catch(() => null)
  const data = await response?.json().catch(() => null)
  if (!response?.ok) {
    const first =
      data &&
      Object.values(data)
        .flat(3)
        .find((item) => typeof item === 'string')
    throw new Error(first ?? 'We could not reach your details. Please try again.')
  }
  return fromServer(data)
}

export const fetchProfile = () => call('/api/profile/')

export const saveProfile = (token, values) =>
  call('/api/profile/', {
    token,
    method: 'PUT',
    body: {
      first_name: values.firstName,
      last_name: values.lastName,
      suffix: values.suffix,
      title: values.title,
      organization: values.organization,
      description: values.description,
      email: values.email,
      profile_url: values.profileUrl,
      phones: values.phones.filter((phone) => phone.display.trim()),
    },
  })

export function uploadPhoto(token, file) {
  const form = new FormData()
  form.append('photo', file)
  return call('/api/profile/photo/', { token, method: 'POST', form })
}

export const removePhoto = (token) => call('/api/profile/photo/', { token, method: 'DELETE' })
