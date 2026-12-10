import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { login } from '../../api/auth.js'
import { useAuth } from '../../auth/AuthContext.js'
import './Login.css'

export default function Login() {
  const { setToken } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const form = Object.fromEntries(new FormData(event.currentTarget))
    setError('')
    setSubmitting(true)
    try {
      setToken(await login(form))
      navigate('/')
    } catch (failure) {
      setError(failure.message)
      setSubmitting(false)
    }
  }

  return (
    <div className="login">
      <h1 className="login-title">Log in</h1>
      <form className="login-form" onSubmit={handleSubmit}>
        <label className="login-field">
          Username
          <input className="login-input" name="username" autoComplete="username" required />
        </label>
        <label className="login-field">
          Password
          <input
            className="login-input"
            name="password"
            type="password"
            autoComplete="current-password"
            required
          />
        </label>
        {error && (
          <p className="login-error" role="alert">
            {error}
          </p>
        )}
        <button className="login-button" disabled={submitting}>
          Log in
        </button>
      </form>
      <p className="login-switch">
        No account?{' '}
        <Link className="login-link" to="/signup">
          Sign up
        </Link>
      </p>
    </div>
  )
}
