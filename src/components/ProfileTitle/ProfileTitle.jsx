import { useProfile } from '../../profile/ProfileContext.js'
import './ProfileTitle.css'

export default function ProfileTitle({ title }) {
  const { profile } = useProfile()
  return <p className="profile-title">{title ?? profile.title}</p>
}
