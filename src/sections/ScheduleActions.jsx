import ActionLink from '../components/ActionLink/ActionLink.jsx'
import './ScheduleActions.css'

// Back goes to the card on the first step (`backTo`), or to the step before (`onBack`); with no
// `backLabel` there is no back button. Continue stays off until the step has what it needs, and
// can be a link (`continueTo`) when it leaves the page, or submit a form elsewhere on the page
// (`form` is its id).
export default function ScheduleActions({
  backLabel,
  backTo,
  onBack,
  continueLabel = 'Continue',
  continueTo,
  ready,
  onContinue,
  form,
}) {
  return (
    <nav className={`schedule-actions${backLabel ? '' : ' single'}`} aria-label="Actions">
      {backLabel && (
        <ActionLink variant="text" to={backTo} onClick={onBack}>
          {backLabel}
        </ActionLink>
      )}
      <ActionLink
        to={continueTo}
        disabled={!ready}
        onClick={onContinue}
        {...(form && { type: 'submit', form })}
      >
        {continueLabel}
      </ActionLink>
    </nav>
  )
}
