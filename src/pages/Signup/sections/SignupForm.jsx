import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { signup } from '../../../api/auth.js'
import { useAuth } from '../../../auth/AuthContext.js'
import Button from '../../../components/Button/Button.jsx'
import FormField from '../../../components/FormField/FormField.jsx'
import './SignupForm.css'

export default function SignupForm() {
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
        <FormField label="Username" name="username" autoComplete="username" />
        <FormField label="Email" name="email" type="email" autoComplete="email" />
        <FormField label="Password" name="password" type="password" autoComplete="new-password" />
        <FormField
          label="Confirm password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
        />
        {error && (
          <p className="signup-error" role="alert">
            {error}
          </p>
        )}
        <Button disabled={submitting}>Sign up</Button>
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
