import { fullName } from '../../data/profile.js'
import './ProfileName.css'

export default function ProfileName({ name = fullName }) {
  return <h1 className="profile-name">{name}</h1>
}
