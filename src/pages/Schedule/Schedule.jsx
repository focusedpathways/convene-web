import { useState } from 'react'
import CardHero from '../../components/CardHero/CardHero.jsx'
import CardPage from '../../components/CardPage/CardPage.jsx'
import ScheduleActions from '../../sections/ScheduleActions.jsx'
import ScheduleCalendar from '../../sections/ScheduleCalendar.jsx'
import ScheduleTimes from '../../sections/ScheduleTimes.jsx'

// The scheduling calendar, shown inside the same card as the home page.
export default function Schedule() {
  const [date, setDate] = useState()
  const [time, setTime] = useState()

  const chooseDate = (next) => {
    setDate(next)
    setTime(undefined) // The times belong to the day, so start over.
  }

  return (
    <CardPage>
      <CardHero />
      <ScheduleCalendar date={date} onChange={chooseDate} />
      <ScheduleTimes date={date} time={time} onChange={setTime} />
      {/* TODO: continue to the client details step once it is built. */}
      <ScheduleActions ready={time !== undefined} onContinue={() => {}} />
    </CardPage>
  )
}
