import './StepTitle.css'

// The small capital-letter label at the top of each step. `as` makes it a real heading
// (such as 'h1') on pages where it is the page's title.
export default function StepTitle({ as: Tag = 'p', id, children }) {
  return (
    <Tag id={id} className="step-title">
      {children}
    </Tag>
  )
}
