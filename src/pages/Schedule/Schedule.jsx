import { useState } from 'react'
import { bookAppointment } from '../../api/booking.js'
import CardHero from '../../components/CardHero/CardHero.jsx'
import CardPage from '../../components/CardPage/CardPage.jsx'
import ScheduleActions from '../../sections/ScheduleActions.jsx'
import ScheduleCalendar from '../../sections/ScheduleCalendar.jsx'
import ScheduleConfirmed from '../../sections/ScheduleConfirmed.jsx'
import ScheduleDetails from '../../sections/ScheduleDetails.jsx'
import ScheduleReview from '../../sections/ScheduleReview.jsx'
import ScheduleServices from '../../sections/ScheduleServices.jsx'
import ScheduleTimes from '../../sections/ScheduleTimes.jsx'

const emptyDetails = { firstName: '', lastName: '', email: '', phone: '', note: '' }
const looksLikeEmail = (text) => /^\S+@\S+\.\S+$/.test(text.trim())

// Scheduling inside the same card as the home page. One step shows at a time:
// 'time' (calendar and times), 'service', 'details', 'review', then 'done'.
export default function Schedule() {
  const [step, setStep] = useState('time')
  const [date, setDate] = useState()
  const [time, setTime] = useState()
  const [service, setService] = useState()
  const [details, setDetails] = useState(emptyDetails)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [booking, setBooking] = useState() // What the server answered, once saved.

  const chooseDate = (next) => {
    setDate(next)
    setTime(undefined) // The times belong to the day, so start over.
  }

  const free = service?.price === undefined

  async function confirm() {
    // TODO: a priced session goes to payment (Stripe) before it is booked.
    if (!free) return
    setError('')
    setSending(true)
    try {
      setBooking(await bookAppointment({ date, time, service, details }))
      setStep('done')
    } catch (failure) {
      setError(failure.message)
    }
    setSending(false)
  }

  // What each step shows, what its buttons say, and when it may continue.
  const steps = {
    time: {
      content: (
        <>
          <ScheduleCalendar date={date} onChange={chooseDate} />
          <ScheduleTimes date={date} time={time} onChange={setTime} />
        </>
      ),
      backLabel: 'Back to card',
      backTo: '/',
      ready: time !== undefined,
      onContinue: () => setStep('service'),
    },
    service: {
      content: <ScheduleServices date={date} time={time} service={service} onChange={setService} />,
      backLabel: 'Change time',
      back: 'time',
      ready: service !== undefined,
      onContinue: () => setStep('details'),
    },
    details: {
      content: <ScheduleDetails details={details} onChange={setDetails} />,
      backLabel: 'Change session',
      back: 'service',
      ready:
        details.firstName.trim() !== '' &&
        details.lastName.trim() !== '' &&
        looksLikeEmail(details.email),
      onContinue: () => setStep('review'),
    },
    review: {
      content: (
        <ScheduleReview date={date} time={time} service={service} details={details} error={error} />
      ),
      backLabel: 'Change details',
      back: 'details',
      continueLabel: free ? 'Confirm booking' : 'Continue to payment',
      ready: !sending,
      onContinue: confirm,
    },
    done: {
      content: (
        <ScheduleConfirmed
          date={date}
          time={time}
          service={service}
          email={details.email}
          booking={booking}
        />
      ),
      continueLabel: 'Done',
      continueTo: '/',
      ready: true,
    },
  }
  const current = steps[step]

  return (
    <CardPage>
      <CardHero />
      {current.content}
      <ScheduleActions
        backLabel={current.backLabel}
        backTo={current.backTo}
        onBack={current.back && (() => setStep(current.back))}
        continueLabel={current.continueLabel}
        continueTo={current.continueTo}
        ready={current.ready}
        onContinue={current.onContinue}
      />
    </CardPage>
  )
}
