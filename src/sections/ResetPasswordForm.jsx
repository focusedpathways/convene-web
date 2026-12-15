import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { confirmPasswordReset } from '../api/auth.js'
import CardField from '../components/CardField/CardField.jsx'
import CardForm from '../components/CardForm/CardForm.jsx'
import CardMessage from '../components/CardMessage/CardMessage.jsx'

// Where the link in the reset email lands: /reset-password?uid=...&token=...
export default function ResetPasswordForm() {
  const [params] = useSearchParams()
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const form = Object.fromEntries(new FormData(event.currentTarget))
    if (form.newPassword !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    setError('')
    setSubmitting(true)
    try {
      await confirmPasswordReset({
        uid: params.get('uid') ?? '',
        token: params.get('token') ?? '',
        newPassword: form.newPassword,
      })
      setDone(true)
    } catch (failure) {
      setError(failure.message)
      setSubmitting(false)
    }
  }

  if (done) {
    return (
      <CardMessage
        id="reset-title"
        title="Password changed"
        action={{ to: '/login', label: 'Log in' }}
      >
        Your password is changed. Log in with it.
      </CardMessage>
    )
  }

  return (
    <CardForm
      id="reset-title"
      title="Choose a new password"
      error={error}
      submitLabel="Save password"
      submitting={submitting}
      onSubmit={handleSubmit}
      back={{ to: '/login' }}
      links={error && <Link to="/forgot-password">Ask for a new link</Link>}
    >
      <CardField
        label="New password"
        name="newPassword"
        type="password"
        autoComplete="new-password"
      />
      <CardField
        label="Confirm new password"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
      />
    </CardForm>
  )
}
