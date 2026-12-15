import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router'
import { fetchAccount, saveAccount } from '../api/auth.js'
import { useAuth } from '../auth/AuthContext.js'
import CardField from '../components/CardField/CardField.jsx'
import CardForm from '../components/CardForm/CardForm.jsx'

// The signed-in person's own name, email and phone. Changing the email changes how they log in.
export default function AccountForm() {
  const { token, isOwner } = useAuth()
  const [values, setValues] = useState(null)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!token) return
    let current = true
    fetchAccount(token)
      .then((account) => current && setValues(account))
      .catch((failure) => current && setError(failure.message))
    return () => {
      current = false
    }
  }, [token])

  // The token lives in memory only, so a refresh means logging in again.
  if (!token) return <Navigate to="/login" replace />

  const change = (event) => {
    setSaved(false)
    setValues({ ...values, [event.target.name]: event.target.value })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSaved(false)
    setSubmitting(true)
    try {
      setValues(await saveAccount(token, values))
      setSaved(true)
    } catch (failure) {
      setError(failure.message)
    }
    setSubmitting(false)
  }

  return (
    <CardForm
      id="account-title"
      title="Your account"
      intro={saved ? 'Saved.' : 'Your email address is also how you log in.'}
      error={error}
      back={{ to: isOwner ? '/settings' : '/appointments' }}
      submitLabel="Save changes"
      submitting={submitting || !values}
      onSubmit={handleSubmit}
      links={<Link to="/password">Change password</Link>}
    >
      <div className="card-form-row">
        <CardField
          label="First name"
          name="firstName"
          autoComplete="given-name"
          value={values?.firstName ?? ''}
          onChange={change}
          required
        />
        <CardField
          label="Last name"
          name="lastName"
          autoComplete="family-name"
          value={values?.lastName ?? ''}
          onChange={change}
          required
        />
      </div>
      <CardField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        value={values?.email ?? ''}
        onChange={change}
        required
      />
      <CardField
        label="Phone"
        optional
        name="phone"
        type="tel"
        autoComplete="tel"
        value={values?.phone ?? ''}
        onChange={change}
      />
    </CardForm>
  )
}
