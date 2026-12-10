import './Help.css'
import HelpCreateAccount from '../../sections/HelpCreateAccount.jsx'
import HelpLogIn from '../../sections/HelpLogIn.jsx'
import HelpCommonQuestions from '../../sections/HelpCommonQuestions.jsx'
import HelpComingSoon from '../../sections/HelpComingSoon.jsx'

// User-facing help. Update the sections whenever a user-visible feature changes.
export default function Help() {
  return (
    <article className="help">
      <h1 className="help-title">Help</h1>
      <HelpCreateAccount />
      <HelpLogIn />
      <HelpCommonQuestions />
      <HelpComingSoon />
    </article>
  )
}
