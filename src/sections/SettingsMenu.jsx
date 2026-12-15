import { Link, Navigate } from 'react-router'
import { useAuth } from '../auth/AuthContext.js'
import { useBrand } from '../brand/BrandContext.js'
import { isBrandSet } from '../brand/isBrandSet.js'
import ActionLink from '../components/ActionLink/ActionLink.jsx'
import StepTitle from '../components/StepTitle/StepTitle.jsx'
import SettingsVideoMinutes from './SettingsVideoMinutes.jsx'
import './Settings.css'

const SET_UP = {
  to: '/settings/brand',
  title: 'Set up your business',
  hint: 'Name, logo and photo',
}

// Related areas sit together: how clients book, then how the card looks, then the account.
const AREAS = [
  { to: '/settings/availability', title: 'Availability', hint: 'Days, hours and how far ahead' },
  { to: '/settings/services', title: 'Services', hint: 'What clients can book' },
  { to: '/settings/policies', title: 'Policies', hint: 'Cancelling and no-shows' },
  { to: '/settings/contact', title: 'Contact details', hint: 'Name, photo, phones and email' },
  { to: '/settings/brand', title: 'Branding', hint: 'Business name, logo and photo' },
  { to: '/account', title: 'Your account', hint: 'Name, email and password' },
]

// The owner's settings, one row per area. Only the owner has any; Back returns to appointments.
export default function SettingsMenu() {
  const { token, isOwner } = useAuth()
  const { brand } = useBrand()

  if (!token) return <Navigate to="/login" replace />
  if (!isOwner) return <Navigate to="/appointments" replace />

  return (
    <div className="settings">
      <div className="settings-body">
        <StepTitle as="h1">Settings</StepTitle>
      </div>
      <ul className="settings-menu">
        {(isBrandSet(brand)
          ? AREAS
          : [SET_UP, ...AREAS.filter((area) => area.to !== SET_UP.to)]
        ).map(({ to, title, hint }) => (
          <li key={to}>
            <Link className="settings-menu-link" to={to}>
              <span className="settings-menu-text">
                <span className="settings-menu-title">{title}</span>
                <span className="settings-menu-hint">{hint}</span>
              </span>
              <span className="settings-menu-chevron" aria-hidden="true">
                ›
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <SettingsVideoMinutes />
      <nav className="settings-actions" aria-label="Actions">
        <ActionLink variant="text" to="/appointments">
          Back
        </ActionLink>
      </nav>
    </div>
  )
}
