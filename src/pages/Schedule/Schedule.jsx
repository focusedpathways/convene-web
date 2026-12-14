import { useState } from 'react'
import { bookAppointment, confirmPayment } from '../../api/booking.js'
import CardHero from '../../components/CardHero/CardHero.jsx'
import CardPage from '../../components/CardPage/CardPage.jsx'
import ScrollHint from '../../components/ScrollHint/ScrollHint.jsx'
import { useScheduleData } from '../../hooks/useScheduleData.js'
import ScheduleActions from '../../sections/ScheduleActions.jsx'
import ScheduleCalendar from '../../sections/ScheduleCalendar.jsx'
import ScheduleConfirmed from '../../sections/ScheduleConfirmed.jsx'
import ScheduleDetails from '../../sections/ScheduleDetails.jsx'
import SchedulePayment from '../../sections/SchedulePayment.jsx'
import ScheduleReview from '../../sections/ScheduleReview.jsx'
import ScheduleServices from '../../sections/ScheduleServices.jsx'
import ScheduleTimes from '../../sections/ScheduleTimes.jsx'
import { priceLabel } from '../../utils/format.js'

const emptyDetails = { firstName: '', lastName: '', email: '', phone: '', note: '' }
const PAYMENT_FORM = 'schedule-payment-form'
const looksLikeEmail = (text) => /^\S+@\S+\.\S+$/.test(text.trim())

// Scheduling inside the same card as the home page. One step shows at a time:
// 'time' (calendar and times), 'service', 'details', 'review', 'pay' (priced sessions only),
// then 'done'.
export default function Schedule() {
  const data = useScheduleData()
  const [step, setStep] = useState('time')
  const [date, setDate] = useState()
  const [time, setTime] = useState() // The chosen slot: { time: '09:00', freeMinutes: 60 }
  const [service, setService] = useState()
  const [details, setDetails] = useState(emptyDetails)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [booking, setBooking] = useState() // What the server answered, once saved.
  const [turnstileToken, setTurnstileToken] = useState('') // Proof from the bot check.
  const [paidButLost, setPaidButLost] = useState(false) // Paid, but the held time was lost.
  const [checkAttempt, setCheckAttempt] = useState(0) // Bumped to start the bot check afresh.

  const chooseDate = (next) => {
    setDate(next)
    setTime(undefined) // The times belong to the day, so start over.
    setService(undefined)
  }

  const chooseTime = (slot) => {
    setTime(slot)
    setService(undefined) // A session chosen earlier may not fit this time.
  }

  const free = service?.price === undefined

  // Saves the booking. A free session is done; a priced one is only held, so go and pay for it.
  async function confirm() {
    setError('')
    setSending(true)
    try {
      const saved = await bookAppointment({
        date,
        time: time.time,
        service,
        details,
        turnstileToken,
      })
      setBooking(saved)
      setStep(saved.requires_payment ? 'pay' : 'done')
    } catch (failure) {
      setError(failure.message)
      // The proof can be used once, and the open times may have changed.
      setTurnstileToken('')
      setCheckAttempt((attempt) => attempt + 1)
      data.reload()
    }
    setSending(false)
  }

  // Stripe accepted the card; the server checks with Stripe, then makes the booking final.
  async function paid() {
    try {
      setBooking(await confirmPayment(booking.id))
      setStep('done')
    } catch (failure) {
      setError(failure.message)
      // The money is kept and the owner will find a new time: nothing more to do here.
      if (failure.code === 'time_lost') setPaidButLost(true)
      data.reload()
    }
    setSending(false)
  }

  // What each step shows, what its buttons say, and when it may continue.
  const steps = {
    time: {
      content: (
        <>
          <ScheduleCalendar availability={data.availability} date={date} onChange={chooseDate} />
          <ScheduleTimes
            status={data.status}
            error={data.error}
            availability={data.availability}
            date={date}
            time={time}
            onChange={chooseTime}
          />
        </>
      ),
      backLabel: 'Back to card',
      backTo: '/',
      ready: time !== undefined,
      onContinue: () => setStep('service'),
    },
    service: {
      content: (
        <ScheduleServices
          services={data.services}
          date={date}
          time={time}
          service={service}
          onChange={setService}
        />
      ),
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
        <ScheduleReview
          date={date}
          time={time}
          service={service}
          details={details}
          error={error}
          onToken={setTurnstileToken}
          checkAttempt={checkAttempt}
        />
      ),
      backLabel: 'Change details',
      back: 'details',
      continueLabel: free ? 'Confirm booking' : 'Continue to payment',
      // Saving a booking needs the bot check's proof.
      ready: !sending && turnstileToken !== '',
      onContinue: confirm,
    },
    pay: {
      content: (
        <SchedulePayment
          date={date}
          time={time}
          service={service}
          clientSecret={booking?.client_secret}
          formId={PAYMENT_FORM}
          paid={paidButLost}
          error={error}
          onPaid={paid}
          onError={setError}
          onBusy={setSending}
        />
      ),
      // Once paid, going back would mean paying a second time, so the only way out is Done.
      backLabel: paidButLost ? undefined : 'Change details',
      back: 'details',
      continueLabel: paidButLost
        ? 'Done'
        : service?.price === undefined
          ? ''
          : `Pay ${priceLabel(service.price)}`,
      continueTo: paidButLost ? '/' : undefined,
      form: paidButLost ? undefined : PAYMENT_FORM,
      ready: !sending,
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
        form={current.form}
      />
      <ScrollHint />
    </CardPage>
  )
}
