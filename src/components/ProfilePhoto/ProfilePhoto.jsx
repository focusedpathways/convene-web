import { profile } from '../../data/profile.js'
import './ProfilePhoto.css'

export default function ProfilePhoto({ image = profile.photo, name = 'Ryan McCollum' }) {
  return <img className="profile-photo" src={image} alt={name} />
}
