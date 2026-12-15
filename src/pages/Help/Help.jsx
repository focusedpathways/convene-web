import './Help.css'
import HelpBookingAVisit from '../../sections/HelpBookingAVisit.jsx'
import HelpContactCard from '../../sections/HelpContactCard.jsx'
import HelpCreateAccount from '../../sections/HelpCreateAccount.jsx'
import HelpLogIn from '../../sections/HelpLogIn.jsx'
import HelpRunningTheBusiness from '../../sections/HelpRunningTheBusiness.jsx'
import HelpCommonQuestions from '../../sections/HelpCommonQuestions.jsx'
import HelpComingSoon from '../../sections/HelpComingSoon.jsx'

// User-facing help. Update the sections whenever a user-visible feature changes.
export default function Help() {
  return (
    <article className="help">
      <h1 className="help-title">Help</h1>
      <HelpContactCard />
      <HelpBookingAVisit />
      <HelpCreateAccount />
      <HelpLogIn />
      <HelpRunningTheBusiness />
      <HelpCommonQuestions />
      <HelpComingSoon />
    </article>
  )
}
