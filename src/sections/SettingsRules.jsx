import { useEffect, useState } from 'react'
import { Navigate } from 'react-router'
import { fetchSettings, saveSettings } from '../api/settings.js'
import { useAuth } from '../auth/AuthContext.js'
import ActionLink from '../components/ActionLink/ActionLink.jsx'
import CardField from '../components/CardField/CardField.jsx'
import StepTitle from '../components/StepTitle/StepTitle.jsx'
import './Settings.css'

const FORM = 'settings-rules-form'

// The owner's business rules, in the card. Back on the left, the one main action (Save) on the right,
// like every other card screen.
export default function SettingsRules() {
  const { token, isOwner } = useAuth()
  const [values, setValues] = useState()
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!token || !isOwner) return
    let current = true
    fetchSettings(token)
      .then((found) => current && setValues(found))
      .catch((failure) => current && setError(failure.message))
    return () => {
      current = false
    }
  }, [token, isOwner])

  // Only the owner has settings; anyone else belongs on their appointments.
  if (!token) return <Navigate to="/login" replace />
  if (!isOwner) return <Navigate to="/appointments" replace />

  const change = (name) => (event) => {
    setValues({ ...values, [name]: event.target.value })
    setSaved(false)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSaving(true)
    try {
      setValues(await saveSettings(token, values))
      setSaved(true)
    } catch (failure) {
      setError(failure.message)
    }
    setSaving(false)
  }

  return (
    <div className="settings">
      <form
        id={FORM}
        className="settings-body"
        onSubmit={handleSubmit}
        aria-labelledby="settings-title"
      >
        <StepTitle as="h1" id="settings-title">
          Business rules
        </StepTitle>
        {values && (
          <div className="settings-fields">
            <CardField
              label="Mark a client absent after (minutes)"
              type="number"
              inputMode="numeric"
              min="1"
              max="120"
              value={values.noShowAfterMinutes}
              onChange={change('noShowAfterMinutes')}
            />
            <CardField
              label="Clients can cancel or move until (hours before)"
              type="number"
              inputMode="numeric"
              min="0"
              max="720"
              value={values.changeCutoffHours}
              onChange={change('changeCutoffHours')}
            />
            <CardField
              label="Flag a call shorter than (minutes)"
              type="number"
              inputMode="numeric"
              min="1"
              max="60"
              value={values.shortCallMinutes}
              onChange={change('shortCallMinutes')}
            />
          </div>
        )}
        {!values && !error && <p className="settings-note">Loading…</p>}
        {error && (
          <p className="settings-error" role="alert">
            {error}
          </p>
        )}
        {saved && (
          <p className="settings-note" role="status">
            Saved.
          </p>
        )}
      </form>

      <nav className="settings-actions" aria-label="Actions">
        <ActionLink variant="text" to="/settings">
          Back
        </ActionLink>
        <ActionLink type="submit" form={FORM} disabled={!values || saving}>
          {saving ? 'Saving…' : 'Save changes'}
        </ActionLink>
      </nav>
    </div>
  )
}
