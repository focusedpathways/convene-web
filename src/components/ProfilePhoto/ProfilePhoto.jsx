import portrait from '../../assets/images/PLACEHOLDER-profile-photo.jpg'
import './ProfilePhoto.css'

export default function ProfilePhoto({ image = portrait, name = 'Ryan McCollum' }) {
  return <img className="profile-photo" src={image} alt={name} />
}
