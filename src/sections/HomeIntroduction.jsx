import ProfileDescription from '../components/ProfileDescription/ProfileDescription.jsx'
import ProfileName from '../components/ProfileName/ProfileName.jsx'
import ProfileTitle from '../components/ProfileTitle/ProfileTitle.jsx'
import './HomeIntroduction.css'

export default function HomeIntroduction({ name, title, description }) {
  return (
    <section className="introduction">
      <ProfileName name={name} />
      <ProfileTitle title={title} />
      <ProfileDescription description={description} />
    </section>
  )
}
