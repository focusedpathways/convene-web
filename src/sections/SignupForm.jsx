import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { signup } from '../api/auth.js'
import { useAuth } from '../auth/AuthContext.js'
import CardField from '../components/CardField/CardField.jsx'
import CardForm from '../components/CardForm/CardForm.jsx'

export default function SignupForm() {
  const { signIn } = useAuth()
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
      const { token, isOwner } = await signup(details)
      signIn(token, isOwner)
      navigate('/')
    } catch (failure) {
      setError(failure.message)
      setSubmitting(false)
    }
  }

  return (
    <CardForm
      id="signup-title"
      title="Sign up"
      error={error}
      back={{ to: '/' }}
      submitLabel="Sign up"
      submitting={submitting}
      onSubmit={handleSubmit}
      links={
        <span>
          Already have an account? <Link to="/login">Log in</Link>
        </span>
      }
    >
      <div className="card-form-row">
        <CardField label="First name" name="first_name" autoComplete="given-name" />
        <CardField label="Last name" name="last_name" autoComplete="family-name" />
      </div>
      <CardField label="Email" name="email" type="email" autoComplete="email" />
      <CardField label="Password" name="password" type="password" autoComplete="new-password" />
      <CardField
        label="Confirm password"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
      />
    </CardForm>
  )
}
