// The business's look: names, logo and banner photo. Anyone can read it; only the owner
// can change it. Pictures are uploaded on their own.
export function fromServer(data) {
  return {
    eyebrow: data.eyebrow,
    name: data.name,
    tagline: data.tagline,
    logo: data.logo,
    hero: data.hero,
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
    throw new Error(first ?? 'We could not reach your branding. Please try again.')
  }
  return fromServer(data)
}

export const fetchBrand = () => call('/api/brand/')

export const saveBrand = (token, values) =>
  call('/api/brand/', {
    token,
    method: 'PUT',
    body: {
      eyebrow: values.eyebrow,
      name: values.name,
      tagline: values.tagline,
    },
  })

// `which` is 'logo' or 'hero'.
export function uploadBrandPicture(token, which, file) {
  const form = new FormData()
  form.append('photo', file)
  return call(`/api/brand/${which}/`, { token, method: 'POST', form })
}

export const removeBrandPicture = (token, which) =>
  call(`/api/brand/${which}/`, { token, method: 'DELETE' })
