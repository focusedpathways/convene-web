import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router'
import { centsToDollars, fetchServices } from '../api/services.js'
import { useAuth } from '../auth/AuthContext.js'
import ActionLink from '../components/ActionLink/ActionLink.jsx'
import StepTitle from '../components/StepTitle/StepTitle.jsx'
import './Settings.css'

// The owner's list of services, one row each; a row opens it to edit. Switched-off ones stay in
// the list, marked, so they can be switched back on.
export default function SettingsServices() {
  const { token, isOwner } = useAuth()
  const [services, setServices] = useState()
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token || !isOwner) return
    let current = true
    fetchServices(token)
      .then((found) => current && setServices(found))
      .catch((failure) => current && setError(failure.message))
    return () => {
      current = false
    }
  }, [token, isOwner])

  if (!token) return <Navigate to="/login" replace />
  if (!isOwner) return <Navigate to="/appointments" replace />

  return (
    <div className="settings">
      <div className="settings-body">
        <StepTitle as="h1">Services</StepTitle>
      </div>
      {!services && !error && <p className="settings-note">Loading…</p>}
      {error && (
        <p className="settings-error" role="alert">
          {error}
        </p>
      )}
      {services && (
        <ul className="settings-menu">
          {services.map((service) => (
            <li key={service.id}>
              <Link className="settings-menu-link" to={`/settings/services/${service.id}`}>
                <span className="settings-menu-text">
                  <span className="settings-menu-title">{service.title}</span>
                  <span className="settings-menu-hint">
                    {service.minutes} minutes ·{' '}
                    {service.priceCents == null ? 'Free' : '$' + centsToDollars(service.priceCents)}
                    {!service.active && ' · Off'}
                  </span>
                </span>
                <span className="settings-menu-chevron" aria-hidden="true">
                  ›
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <nav className="settings-actions" aria-label="Actions">
        <ActionLink variant="text" to="/settings">
          Back
        </ActionLink>
        <ActionLink to="/settings/services/new">Add a service</ActionLink>
      </nav>
    </div>
  )
}
