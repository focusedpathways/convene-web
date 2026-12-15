import { useParams } from 'react-router'
import ActionLink from '../../components/ActionLink/ActionLink.jsx'
import CardHero from '../../components/CardHero/CardHero.jsx'
import CardPage from '../../components/CardPage/CardPage.jsx'
import MeetStatus from '../../sections/MeetStatus.jsx'
import './Meet.css'

// The address in a booking's video meeting link, such as /meet/c-3f9a…: the same card as the
// home page, showing whether the room is open yet and the way in once it is.
export default function Meet() {
  const { room } = useParams()

  return (
    <CardPage>
      <CardHero />
      <MeetStatus room={room} />
      <div className="meet-back">
        <ActionLink variant="text" to="/appointments">
          Back to appointments
        </ActionLink>
      </div>
    </CardPage>
  )
}
