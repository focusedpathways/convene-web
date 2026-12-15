import CardHero from '../../components/CardHero/CardHero.jsx'
import CardPage from '../../components/CardPage/CardPage.jsx'
import ScrollHint from '../../components/ScrollHint/ScrollHint.jsx'
import AppointmentsList from '../../sections/AppointmentsList.jsx'

// The same card as the home and scheduling pages, with the person's upcoming appointments in it.
export default function Appointments() {
  return (
    <CardPage>
      <CardHero />
      <AppointmentsList />
      <ScrollHint />
    </CardPage>
  )
}
