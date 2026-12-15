import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { changePassword } from '../api/auth.js'
import { useAuth } from '../auth/AuthContext.js'
import CardField from '../components/CardField/CardField.jsx'
import CardForm from '../components/CardForm/CardForm.jsx'

// Where someone lands after logging in with the one-time password from their booking email.
export default function ChangePasswordForm() {
  const { token, isOwner } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // The token lives in memory only, so a refresh means logging in again.
  if (!token) return <Navigate to="/login" replace />

  async function handleSubmit(event) {
    event.preventDefault()
    const form = Object.fromEntries(new FormData(event.currentTarget))
    setError('')
    setSubmitting(true)
    try {
      await changePassword(token, {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      })
      navigate('/appointments')
    } catch (failure) {
      setError(failure.message)
      setSubmitting(false)
    }
  }

  return (
    <CardForm
      id="password-title"
      title="Choose your password"
      intro="Enter the password you just logged in with (the one-time password from your email), then choose a password of your own."
      error={error}
      back={{ to: isOwner ? '/settings' : '/appointments' }}
      submitLabel="Save password"
      submitting={submitting}
      onSubmit={handleSubmit}
    >
      <CardField
        label="Current password"
        name="currentPassword"
        type="password"
        autoComplete="current-password"
      />
      <CardField
        label="New password"
        name="newPassword"
        type="password"
        autoComplete="new-password"
      />
    </CardForm>
  )
}
