import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { changePassword } from '../api/auth.js'
import { useAuth } from '../auth/AuthContext.js'
import Button from '../components/Button/Button.jsx'
import FormField from '../components/FormField/FormField.jsx'
import './ChangePasswordForm.css'

// Where someone lands after logging in with the one-time password from their booking email.
export default function ChangePasswordForm() {
  const { token } = useAuth()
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
    <div className="change-password">
      <h1 className="change-password-title">Choose your password</h1>
      <p className="change-password-hint">
        Enter the one-time password from your email, then a new password of your own.
      </p>
      <form className="change-password-form" onSubmit={handleSubmit}>
        <FormField
          label="One-time password"
          name="currentPassword"
          type="password"
          autoComplete="current-password"
        />
        <FormField
          label="New password"
          name="newPassword"
          type="password"
          autoComplete="new-password"
        />
        {error && (
          <p className="change-password-error" role="alert">
            {error}
          </p>
        )}
        <Button disabled={submitting}>Save password</Button>
      </form>
    </div>
  )
}
