import { useProfile } from '../../profile/ProfileContext.js'
import './ProfileDescription.css'

export default function ProfileDescription({ description }) {
  const { profile } = useProfile()
  return <p className="profile-description">{description ?? profile.description}</p>
}
