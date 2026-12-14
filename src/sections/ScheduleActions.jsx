import ActionLink from '../components/ActionLink/ActionLink.jsx'
import './ScheduleActions.css'

// Continue stays off until a time is chosen. The details step comes next and is not built yet.
export default function ScheduleActions({ ready, onContinue }) {
  return (
    <nav className="schedule-actions" aria-label="Actions">
      <ActionLink variant="text" to="/">
        Back to card
      </ActionLink>
      <ActionLink disabled={!ready} onClick={onContinue}>
        Continue
      </ActionLink>
    </nav>
  )
}
