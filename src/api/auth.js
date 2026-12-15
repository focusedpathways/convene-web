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
            .map((error) =>
              field === 'non_field_errors' ? error : `${field.replaceAll('_', ' ')}: ${error}`,
            ),
        )
      : ['Something went wrong. Please try again.']
  throw new Error(messages.join('\n'))
}

// Resolves with { token, mustChangePassword, isOwner }: mustChangePassword is true while the
// password is still the one-time one we emailed after a booking; isOwner is for the business
// owner's account.
export async function login(credentials) {
  const data = await postAuth('login', credentials)
  return {
    token: data.token,
    mustChangePassword: data.must_change_password,
    isOwner: Boolean(data.is_owner),
  }
}

// Resolves to { token, isOwner }: on an installation with no owner yet, the first account to sign
// up is the owner.
export async function signup(details) {
  const { token, is_owner: isOwner } = await postAuth('signup', details)
  return { token, isOwner: Boolean(isOwner) }
}

// Asks for a reset link by email. It answers the same whether or not the email has an account.
export async function requestPasswordReset({ email, turnstileToken }) {
  const response = await fetch('/api/auth/reset/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, turnstile_token: turnstileToken }),
  }).catch(() => null)
  if (response?.status === 204) return

  const data = await response?.json().catch(() => null)
  throw new Error(
    data?.turnstile_token?.[0] ??
      (response?.status === 429
        ? 'Too many tries. Please wait a while and try again.'
        : 'Something went wrong. Please try again.'),
  )
}

// Sets the new password from the link in the email.
export async function confirmPasswordReset({ uid, token, newPassword }) {
  const response = await fetch('/api/auth/reset/confirm/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ uid, token, new_password: newPassword }),
  }).catch(() => null)
  if (response?.status === 204) return

  const data = await response?.json().catch(() => null)
  throw new Error(
    data?.detail ?? data?.new_password?.join('\n') ?? 'Something went wrong. Please try again.',
  )
}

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

// Ends the session on the server. The person is signed out here whatever the answer, so a
// failure (such as no connection) is ignored.
export async function logout(token) {
  await fetch('/api/auth/logout/', {
    method: 'POST',
    headers: { Authorization: `Token ${token}` },
  }).catch(() => null)
}
