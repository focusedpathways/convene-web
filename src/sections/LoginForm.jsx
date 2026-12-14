import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { login } from '../api/auth.js'
import { useAuth } from '../auth/AuthContext.js'
import Button from '../components/Button/Button.jsx'
import FormField from '../components/FormField/FormField.jsx'
import './LoginForm.css'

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
    <div className="login">
      <h1 className="login-title">Log in</h1>
      <form className="login-form" onSubmit={handleSubmit}>
        <FormField label="Email or username" name="username" autoComplete="username" />
        <FormField
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
        />
        {error && (
          <p className="login-error" role="alert">
            {error}
          </p>
        )}
        <Button disabled={submitting}>Log in</Button>
      </form>
      <p className="login-switch">
        <Link className="login-link" to="/forgot-password">
          Forgot your password?
        </Link>
      </p>
      <p className="login-switch">
        No account?{' '}
        <Link className="login-link" to="/signup">
          Sign up
        </Link>
      </p>
    </div>
  )
}
