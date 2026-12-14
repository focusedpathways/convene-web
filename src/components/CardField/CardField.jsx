import './CardField.css'

// A labelled text box for the card: one line, or several with `multiline`.
// Extra props (name, type, value, onChange, autoComplete…) go to the input.
export default function CardField({ label, optional, multiline, ...inputProps }) {
  const Input = multiline ? 'textarea' : 'input'

  return (
    <label className="card-field">
      <span className="card-field-label">
        {label}
        {optional && <span className="card-field-optional"> (optional)</span>}
      </span>
      <Input className="card-field-input" rows={multiline ? 3 : undefined} {...inputProps} />
    </label>
  )
}
