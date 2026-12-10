import './ProfileDescription.css'

export default function ProfileDescription({
  description = 'I train and support the people who support other people.',
}) {
  return <p className="profile-description">{description}</p>
}
