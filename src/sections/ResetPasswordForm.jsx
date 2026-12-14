import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { confirmPasswordReset } from '../api/auth.js'
import Button from '../components/Button/Button.jsx'
import FormField from '../components/FormField/FormField.jsx'
import './ResetPasswordForm.css'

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

  return (
    <div className="reset-password">
      <h1 className="reset-password-title">Choose a new password</h1>
      {done ? (
        <p role="status">
          Your password is changed.{' '}
          <Link className="reset-password-link" to="/login">
            Log in
          </Link>{' '}
          with it.
        </p>
      ) : (
        <form className="reset-password-form" onSubmit={handleSubmit}>
          <FormField
            label="New password"
            name="newPassword"
            type="password"
            autoComplete="new-password"
          />
          <FormField
            label="Confirm new password"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
          />
          {error && (
            <p className="reset-password-error" role="alert">
              {error}
            </p>
          )}
          <Button disabled={submitting}>Save password</Button>
        </form>
      )}
      {error && !done && (
        <p className="reset-password-again">
          <Link className="reset-password-link" to="/forgot-password">
            Ask for a new link
          </Link>
        </p>
      )}
    </div>
  )
}
