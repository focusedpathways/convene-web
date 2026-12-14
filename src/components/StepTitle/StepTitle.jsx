import './StepTitle.css'

// The small capital-letter label at the top of each step.
export default function StepTitle({ id, children }) {
  return (
    <p id={id} className="step-title">
      {children}
    </p>
  )
}
