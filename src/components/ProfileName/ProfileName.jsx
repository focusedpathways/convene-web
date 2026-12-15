import { useProfile } from '../../profile/ProfileContext.js'
import './ProfileName.css'

export default function ProfileName({ name }) {
  const { fullName } = useProfile()
  return <h1 className="profile-name">{name ?? fullName}</h1>
}
