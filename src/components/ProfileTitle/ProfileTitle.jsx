import { profile } from '../../data/profile.js'
import './ProfileTitle.css'

export default function ProfileTitle({ title = profile.title }) {
  return <p className="profile-title">{title}</p>
}
