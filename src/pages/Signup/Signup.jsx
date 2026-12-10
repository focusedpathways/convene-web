import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { signup } from '../../api/auth.js'
import { useAuth } from '../../auth/AuthContext.js'
import './Signup.css'

export default function Signup() {
  const { setToken } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const { confirmPassword, ...details } = Object.fromEntries(new FormData(event.currentTarget))
    if (details.password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    setError('')
    setSubmitting(true)
    try {
      setToken(await signup(details))
      navigate('/')
    } catch (failure) {
      setError(failure.message)
      setSubmitting(false)
    }
  }

  return (
    <div className="signup">
      <h1 className="signup-title">Sign up</h1>
      <form className="signup-form" onSubmit={handleSubmit}>
        <label className="signup-field">
          Username
          <input className="signup-input" name="username" autoComplete="username" required />
        </label>
        <label className="signup-field">
          Email
          <input className="signup-input" name="email" type="email" autoComplete="email" required />
        </label>
        <label className="signup-field">
          Password
          <input
            className="signup-input"
            name="password"
            type="password"
            autoComplete="new-password"
            required
          />
        </label>
        <label className="signup-field">
          Confirm password
          <input
            className="signup-input"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
          />
        </label>
        {error && (
          <p className="signup-error" role="alert">
            {error}
          </p>
        )}
        <button className="signup-button" disabled={submitting}>
          Sign up
        </button>
      </form>
      <p className="signup-switch">
        Already have an account?{' '}
        <Link className="signup-link" to="/login">
          Log in
        </Link>
      </p>
    </div>
  )
}
