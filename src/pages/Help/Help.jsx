import './Help.css'
import CreateAccount from './sections/CreateAccount.jsx'
import LogIn from './sections/LogIn.jsx'
import CommonQuestions from './sections/CommonQuestions.jsx'
import ComingSoon from './sections/ComingSoon.jsx'

// User-facing help. Update the sections whenever a user-visible feature changes.
export default function Help() {
  return (
    <article className="help">
      <h1 className="help-title">Help</h1>
      <CreateAccount />
      <LogIn />
      <CommonQuestions />
      <ComingSoon />
    </article>
  )
}
