import { useState } from 'react'
import { Link } from 'react-router'
import { requestPasswordReset } from '../api/auth.js'
import Button from '../components/Button/Button.jsx'
import FormField from '../components/FormField/FormField.jsx'
import Turnstile from '../components/Turnstile/Turnstile.jsx'
import './ForgotPasswordForm.css'

// Asks for an email address and sends a reset link to it. The page says the same thing
// whether or not that address has an account, so it cannot be used to find out.
export default function ForgotPasswordForm() {
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [turnstileToken, setTurnstileToken] = useState('')
  const [checkAttempt, setCheckAttempt] = useState(0)

  async function handleSubmit(event) {
    event.preventDefault()
    const { email } = Object.fromEntries(new FormData(event.currentTarget))
    setError('')
    setSubmitting(true)
    try {
      await requestPasswordReset({ email, turnstileToken })
      setSent(true)
    } catch (failure) {
      setError(failure.message)
      setTurnstileToken('')
      setCheckAttempt((attempt) => attempt + 1) // The proof works once, so check afresh.
      setSubmitting(false)
    }
  }

  return (
    <div className="forgot-password">
      <h1 className="forgot-password-title">Forgot your password?</h1>
      {sent ? (
        <p role="status">
          If that email address has an account, we have sent a link to choose a new password. It can
          take a minute or two to arrive.
        </p>
      ) : (
        <>
          <p className="forgot-password-hint">
            Enter your email address and we will send you a link to choose a new password.
          </p>
          <form className="forgot-password-form" onSubmit={handleSubmit}>
            <FormField label="Email" name="email" type="email" autoComplete="email" />
            <Turnstile key={checkAttempt} onToken={setTurnstileToken} />
            {error && (
              <p className="forgot-password-error" role="alert">
                {error}
              </p>
            )}
            <Button disabled={submitting || turnstileToken === ''}>Send the link</Button>
          </form>
        </>
      )}
      <p className="forgot-password-back">
        <Link className="forgot-password-link" to="/login">
          Back to log in
        </Link>
      </p>
    </div>
  )
}
