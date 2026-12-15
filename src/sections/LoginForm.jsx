import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { login } from '../api/auth.js'
import { useAuth } from '../auth/AuthContext.js'
import CardField from '../components/CardField/CardField.jsx'
import CardForm from '../components/CardForm/CardForm.jsx'

export default function LoginForm() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const form = Object.fromEntries(new FormData(event.currentTarget))
    setError('')
    setSubmitting(true)
    try {
      const { token, mustChangePassword, isOwner } = await login(form)
      signIn(token, isOwner)
      // After a booking, the first login is with the emailed one-time password.
      navigate(mustChangePassword ? '/password' : '/appointments')
    } catch (failure) {
      setError(failure.message)
      setSubmitting(false)
    }
  }

  return (
    <CardForm
      id="login-title"
      title="Log in"
      error={error}
      back={{ to: '/' }}
      submitLabel="Log in"
      submitting={submitting}
      onSubmit={handleSubmit}
      links={
        <>
          <Link to="/forgot-password">Forgot your password?</Link>
          <span>
            No account? <Link to="/signup">Sign up</Link>
          </span>
        </>
      }
    >
      <CardField label="Email" name="username" autoComplete="username" />
      <CardField label="Password" name="password" type="password" autoComplete="current-password" />
    </CardForm>
  )
}
