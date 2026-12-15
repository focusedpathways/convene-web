import { useProfile } from '../../profile/ProfileContext.js'
import './ProfilePhoto.css'

export default function ProfilePhoto({ image, name }) {
  const { profile } = useProfile()
  return (
    <img
      className="profile-photo"
      src={image ?? profile.photo}
      alt={name ?? `${profile.firstName} ${profile.lastName}`}
    />
  )
}
