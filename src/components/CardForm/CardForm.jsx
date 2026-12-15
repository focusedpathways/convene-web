import ActionLink from '../ActionLink/ActionLink.jsx'
import StepTitle from '../StepTitle/StepTitle.jsx'
import './CardForm.css'

// A form that fills the card under its header: a title, the fields (`children`, usually
// CardField), an error message, one main button, and `links` (such as "Sign up") beneath it.
// `back` ({ to }) adds a quiet Back on the left, with the main button on the right, like the other
// card screens. `intro` is a sentence of explanation under the title. Wrap two short fields in
// <div className="card-form-row"> to put them side by side.
export default function CardForm({
  title,
  id,
  intro,
  error,
  submitLabel,
  submitting,
  onSubmit,
  back,
  links,
  children,
}) {
  return (
    <form className="card-form" onSubmit={onSubmit} aria-labelledby={id}>
      <div className="card-form-body">
        <StepTitle as="h1" id={id}>
          {title}
        </StepTitle>
        {intro && <p className="card-form-intro">{intro}</p>}
        <div className="card-form-fields">{children}</div>
        {error && (
          <p className="card-form-error" role="alert">
            {error}
          </p>
        )}
      </div>
      <div className="card-form-actions">
        {back ? (
          <div className="card-form-buttons">
            <ActionLink variant="text" to={back.to}>
              Back
            </ActionLink>
            <ActionLink type="submit" disabled={submitting}>
              {submitLabel}
            </ActionLink>
          </div>
        ) : (
          <ActionLink type="submit" disabled={submitting}>
            {submitLabel}
          </ActionLink>
        )}
        {links && <div className="card-form-links">{links}</div>}
      </div>
    </form>
  )
}
