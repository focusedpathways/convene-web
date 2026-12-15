import ActionLink from '../ActionLink/ActionLink.jsx'
import StepTitle from '../StepTitle/StepTitle.jsx'
import './CardMessage.css'

// A short result that fills the card under its header, such as "Your password is changed": a
// title, the message (`children`, read out as a status) and one main action (`action`: { to,
// label }), like the card forms.
export default function CardMessage({ id, title, action, children }) {
  return (
    <section className="card-message" aria-labelledby={id}>
      <div className="card-message-body">
        <StepTitle as="h1" id={id}>
          {title}
        </StepTitle>
        <p className="card-message-text" role="status">
          {children}
        </p>
      </div>
      <div className="card-message-actions">
        <ActionLink to={action.to}>{action.label}</ActionLink>
      </div>
    </section>
  )
}
