import { useEffect, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router'
import { centsToDollars, deleteService, fetchServices, saveService } from '../api/services.js'
import { useAuth } from '../auth/AuthContext.js'
import ActionLink from '../components/ActionLink/ActionLink.jsx'
import CardField from '../components/CardField/CardField.jsx'
import StepTitle from '../components/StepTitle/StepTitle.jsx'
import './Settings.css'

const FORM = 'settings-service-form'
const LENGTHS = [15, 30, 45, 60, 90, 120]
const BLANK = { title: '', description: '', minutes: 60, dollars: '', active: true }

// Adding a service, or changing one (its id is in the address; "new" adds). Back on the left,
// Save on the right, like every other card screen.
export default function SettingsService() {
  const { token, isOwner } = useAuth()
  const { id } = useParams()
  const navigate = useNavigate()
  const adding = id === 'new'
  const [values, setValues] = useState(adding ? BLANK : undefined)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [confirming, setConfirming] = useState(false)

  useEffect(() => {
    if (!token || !isOwner || adding) return
    let current = true
    fetchServices(token)
      .then((all) => {
        if (!current) return
        const found = all.find((service) => String(service.id) === id)
        if (!found) return setError('We could not find that service.')
        setValues({
          title: found.title,
          description: found.description,
          minutes: found.minutes,
          dollars: centsToDollars(found.priceCents),
          active: found.active,
        })
      })
      .catch((failure) => current && setError(failure.message))
    return () => {
      current = false
    }
  }, [token, isOwner, adding, id])

  if (!token) return <Navigate to="/login" replace />
  if (!isOwner) return <Navigate to="/appointments" replace />

  const change = (name) => (event) => setValues({ ...values, [name]: event.target.value })

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSaving(true)
    try {
      await saveService(token, adding ? null : Number(id), values)
      navigate('/settings/services')
    } catch (failure) {
      setError(failure.message)
      setSaving(false)
    }
  }

  // Only a service nobody has booked can go; the server refuses the rest and says why.
  async function handleDelete() {
    setError('')
    setSaving(true)
    try {
      await deleteService(token, Number(id))
      navigate('/settings/services')
    } catch (failure) {
      setError(failure.message)
      setConfirming(false)
      setSaving(false)
    }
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
          {adding ? 'Add a service' : 'Edit service'}
        </StepTitle>
        {values && (
          <div className="settings-fields">
            <CardField
              label="Name"
              maxLength={100}
              value={values.title}
              onChange={change('title')}
            />
            <CardField
              label="Short description"
              optional
              maxLength={200}
              value={values.description}
              onChange={change('description')}
            />
            <div className="settings-pair">
              <label className="card-field">
                <span className="card-field-label">Length</span>
                <select
                  className="card-field-input"
                  value={values.minutes}
                  onChange={change('minutes')}
                >
                  {LENGTHS.map((minutes) => (
                    <option key={minutes} value={minutes}>
                      {minutes} minutes
                    </option>
                  ))}
                </select>
              </label>
              <CardField
                label="Price in dollars"
                optional
                type="number"
                inputMode="decimal"
                min="1"
                step="0.01"
                placeholder="Free"
                value={values.dollars}
                onChange={change('dollars')}
              />
            </div>
            <label className="settings-check">
              <input
                type="checkbox"
                checked={values.active}
                onChange={(event) => setValues({ ...values, active: event.target.checked })}
              />
              Clients can book this
            </label>
            {!adding && !confirming && (
              <button type="button" className="settings-delete" onClick={() => setConfirming(true)}>
                Delete this service
              </button>
            )}
            {!adding && confirming && (
              <div className="settings-delete-confirm">
                <p>Delete it for good? A service with visits on record can only be switched off.</p>
                <div className="settings-delete-actions">
                  <button type="button" className="settings-delete" onClick={handleDelete}>
                    Yes, delete
                  </button>
                  <button
                    type="button"
                    className="settings-delete"
                    onClick={() => setConfirming(false)}
                  >
                    Keep it
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
        {!values && !error && <p className="settings-note">Loading…</p>}
        {error && (
          <p className="settings-error" role="alert">
            {error}
          </p>
        )}
      </form>

      <nav className="settings-actions" aria-label="Actions">
        <ActionLink variant="text" to="/settings/services">
          Back
        </ActionLink>
        <ActionLink type="submit" form={FORM} disabled={!values || saving}>
          {saving ? 'Saving…' : 'Save changes'}
        </ActionLink>
      </nav>
    </div>
  )
}
