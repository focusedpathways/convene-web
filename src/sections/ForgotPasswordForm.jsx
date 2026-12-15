import { useState } from 'react'
import { requestPasswordReset } from '../api/auth.js'
import CardField from '../components/CardField/CardField.jsx'
import CardForm from '../components/CardForm/CardForm.jsx'
import CardMessage from '../components/CardMessage/CardMessage.jsx'
import Turnstile from '../components/Turnstile/Turnstile.jsx'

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

  if (sent) {
    return (
      <CardMessage
        id="forgot-title"
        title="Check your email"
        action={{ to: '/login', label: 'Back to log in' }}
      >
        If that email address has an account, we have sent a link to choose a new password. It can
        take a minute or two to arrive.
      </CardMessage>
    )
  }

  return (
    <CardForm
      id="forgot-title"
      title="Forgot your password?"
      intro="Enter your email address and we will send you a link to choose a new password."
      error={error}
      submitLabel="Send the link"
      submitting={submitting || turnstileToken === ''}
      onSubmit={handleSubmit}
      back={{ to: '/login' }}
    >
      <CardField label="Email" name="email" type="email" autoComplete="email" />
      <Turnstile key={checkAttempt} onToken={setTurnstileToken} />
    </CardForm>
  )
}
