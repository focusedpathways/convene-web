async function postAuth(path, body) {
  const response = await fetch(`/api/auth/${path}/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }).catch(() => null)

  const data = await response?.json().catch(() => null)
  if (response?.ok && data?.token) return data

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

// Resolves with { token, mustChangePassword }: true while the password is still the one-time
// one we emailed after a booking.
export async function login(credentials) {
  const data = await postAuth('login', credentials)
  return { token: data.token, mustChangePassword: data.must_change_password }
}

export const signup = async (details) => (await postAuth('signup', details)).token

// Rejects with a message to show the person.
export async function changePassword(token, { currentPassword, newPassword }) {
  const response = await fetch('/api/auth/password/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Token ${token}` },
    body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
  }).catch(() => null)
  if (response?.ok) return

  const data = await response?.json().catch(() => null)
  throw new Error(
    response?.status === 400 && data
      ? Object.values(data).flat().join('\n')
      : 'Something went wrong. Please try again.',
  )
}
