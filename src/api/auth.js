async function postAuth(path, body) {
  const response = await fetch(`/api/auth/${path}/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }).catch(() => null)

  const data = await response?.json().catch(() => null)
  if (response?.ok && data?.token) return data.token

  // Django REST Framework reports validation errors as { field: [messages] }.
  const messages =
    response?.status === 400 && data
      ? Object.entries(data).flatMap(([field, errors]) =>
          [errors]
            .flat()
            .map((error) => (field === 'non_field_errors' ? error : `${field}: ${error}`)),
        )
      : ['Something went wrong. Please try again.']
  throw new Error(messages.join('\n'))
}

export const login = (credentials) => postAuth('login', credentials)
export const signup = (details) => postAuth('signup', details)
