import CardField from '../components/CardField/CardField.jsx'
import StepTitle from '../components/StepTitle/StepTitle.jsx'
import './ScheduleDetails.css'

// The client's details. `details` holds firstName, lastName, email, phone and note; `onChange` gets the new set.
export default function ScheduleDetails({ details, onChange }) {
  const field = (name) => ({
    name,
    value: details[name],
    onChange: (event) => onChange({ ...details, [name]: event.target.value }),
  })

  return (
    <section className="schedule-details" aria-labelledby="details-title">
      <StepTitle id="details-title">Your details</StepTitle>
      <div className="schedule-details-fields">
        <div className="schedule-details-names">
          <CardField
            label="First name"
            autoComplete="given-name"
            required
            {...field('firstName')}
          />
          <CardField label="Last name" autoComplete="family-name" required {...field('lastName')} />
        </div>
        <CardField label="Email" type="email" autoComplete="email" required {...field('email')} />
        <CardField label="Phone" type="tel" autoComplete="tel" optional {...field('phone')} />
        <CardField label="Anything we should know?" multiline optional {...field('note')} />
      </div>
    </section>
  )
}
