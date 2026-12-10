import './FormField.css'

// A labelled input. Extra props (name, type, autoComplete…) go to the <input>.
export default function FormField({ label, ...inputProps }) {
  return (
    <label className="form-field">
      {label}
      <input className="form-input" required {...inputProps} />
    </label>
  )
}
