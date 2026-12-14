import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js'
import { loadStripe } from '@stripe/stripe-js'
import StepTitle from '../components/StepTitle/StepTitle.jsx'
import { dayLabel, priceLabel, timeLabel } from '../utils/format.js'
import './SchedulePayment.css'

// Stripe's public key. It is meant for browsers; the secret key stays on the server.
let stripePromise
function getStripe() {
  const key = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
  if (!key) return null
  stripePromise ??= loadStripe(key) // Loaded once, the first time a card is needed.
  return stripePromise
}

// Matches the card: navy accents and the page's font.
const appearance = {
  theme: 'stripe',
  variables: {
    colorPrimary: '#002554',
    colorText: '#2E3A4A',
    fontFamily: 'Source Sans 3, sans-serif',
  },
}

// The card form. Its submit button lives in the card's action bar, linked by the form's id.
function PaymentForm({ formId, onPaid, onError, onBusy }) {
  const stripe = useStripe()
  const elements = useElements()

  async function submit(event) {
    event.preventDefault()
    if (!stripe || !elements) return
    onBusy(true)
    onError('')
    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: 'if_required', // Cards never leave the page.
      confirmParams: { return_url: window.location.href },
    })
    if (error) {
      onError(error.message)
      onBusy(false)
    } else if (paymentIntent?.status === 'succeeded') {
      onPaid()
    } else {
      onError('The payment is still being processed. Please wait a moment and try again.')
      onBusy(false)
    }
  }

  return (
    <form id={formId} onSubmit={submit}>
      <PaymentElement />
    </form>
  )
}

// Step shown for a priced session: what is owed and the card form. `clientSecret` comes from
// the server when the time is held; `formId` links the card's Pay button to the form. `onPaid` runs after Stripe accepts the card.
export default function SchedulePayment({
  date,
  time,
  service,
  clientSecret,
  formId,
  paid,
  error,
  onPaid,
  onError,
  onBusy,
}) {
  const stripe = getStripe()

  return (
    <section className="schedule-payment" aria-labelledby="payment-title">
      <StepTitle id="payment-title">Payment</StepTitle>
      <p className="schedule-payment-summary">
        {service.title} · {dayLabel(date)}, {timeLabel(time.time)}
        <strong>{priceLabel(service.price)}</strong>
      </p>
      <p className="schedule-payment-hold">
        We are holding this time for you for 15 minutes. Payments are non-refundable.
      </p>
      {paid ? null : stripe ? (
        <Elements stripe={stripe} options={{ clientSecret, appearance }}>
          <PaymentForm formId={formId} onPaid={onPaid} onError={onError} onBusy={onBusy} />
        </Elements>
      ) : (
        <p className="schedule-payment-error" role="alert">
          Payment is not set up yet.
        </p>
      )}
      {error && (
        <p className="schedule-payment-error" role="alert">
          {error}
        </p>
      )}
    </section>
  )
}
