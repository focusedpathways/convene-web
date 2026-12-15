import { useEffect, useState } from 'react'
import { Navigate } from 'react-router'
import { fetchAvailability, saveAvailability } from '../api/availability.js'
import { useAuth } from '../auth/AuthContext.js'
import ActionLink from '../components/ActionLink/ActionLink.jsx'
import CardField from '../components/CardField/CardField.jsx'
import StepTitle from '../components/StepTitle/StepTitle.jsx'
import './Settings.css'

const FORM = 'settings-availability-form'
const NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

// When clients can book: the days and hours (one stretch per day, on the business's own clock)
// and how far ahead.
export default function SettingsAvailability() {
  const { token, isOwner } = useAuth()
  const [hours, setHours] = useState()
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!token || !isOwner) return
    let current = true
    fetchAvailability(token)
      .then((found) => current && setHours(found))
      .catch((failure) => current && setError(failure.message))
    return () => {
      current = false
    }
  }, [token, isOwner])

  if (!token) return <Navigate to="/login" replace />
  if (!isOwner) return <Navigate to="/appointments" replace />

  const change = (weekday, changes) => {
    setHours({
      ...hours,
      days: hours.days.map((day) => (day.weekday === weekday ? { ...day, ...changes } : day)),
    })
    setSaved(false)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSaving(true)
    try {
      setHours(await saveAvailability(token, hours))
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
        aria-labelledby="settings-availability-title"
      >
        <StepTitle as="h1" id="settings-availability-title">
          Availability
        </StepTitle>
        {hours && (
          <>
            <p className="settings-note">
              {hours.timeZone.replace('_', ' ')} time. Untick a day to close it.
            </p>
            <div className="settings-hours">
              {hours.days.map((day) => (
                <div className="settings-hours-day" key={day.weekday}>
                  <label className="settings-hours-name">
                    <input
                      type="checkbox"
                      checked={day.open}
                      onChange={(event) => change(day.weekday, { open: event.target.checked })}
                    />
                    <span>{NAMES[day.weekday]}</span>
                  </label>
                  <input
                    className="settings-time"
                    type="time"
                    aria-label={`${NAMES[day.weekday]} opens`}
                    value={day.start}
                    disabled={!day.open}
                    onChange={(event) => change(day.weekday, { start: event.target.value })}
                  />
                  <span aria-hidden="true">to</span>
                  <input
                    className="settings-time"
                    type="time"
                    aria-label={`${NAMES[day.weekday]} closes`}
                    value={day.end}
                    disabled={!day.open}
                    onChange={(event) => change(day.weekday, { end: event.target.value })}
                  />
                </div>
              ))}
            </div>
            <CardField
              label="Clients can book up to (days ahead)"
              type="number"
              inputMode="numeric"
              min="1"
              max="365"
              value={hours.maxDaysAhead}
              onChange={(event) => {
                setHours({ ...hours, maxDaysAhead: event.target.value })
                setSaved(false)
              }}
            />
          </>
        )}
        {!hours && !error && <p className="settings-note">Loading…</p>}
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
        <ActionLink type="submit" form={FORM} disabled={!hours || saving}>
          {saving ? 'Saving…' : 'Save changes'}
        </ActionLink>
      </nav>
    </div>
  )
}
