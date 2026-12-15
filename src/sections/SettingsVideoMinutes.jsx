import { useEffect, useState } from 'react'
import { fetchVideoMinutes } from '../api/videoMinutes.js'
import { useAuth } from '../auth/AuthContext.js'

const WARN_AT = 0.8
const number = new Intl.NumberFormat('en-US')

// How many video minutes the business has used and has left in any 30 days. Shown quietly on
// the settings menu; nothing is shown if the numbers cannot be fetched.
export default function SettingsVideoMinutes() {
  const { token } = useAuth()
  const [minutes, setMinutes] = useState(null)

  useEffect(() => {
    let current = true
    fetchVideoMinutes(token).then((data) => current && setMinutes(data))
    return () => {
      current = false
    }
  }, [token])

  if (!minutes) return null
  const low = minutes.used + minutes.planned >= minutes.limit * WARN_AT

  return (
    <section className="settings-minutes" aria-label="Video minutes">
      <p>
        <span className="settings-minutes-title">Video minutes, 30 days: </span>
        {number.format(minutes.used)} used · {number.format(minutes.remaining)} left
      </p>
      {low && (
        <p className="settings-minutes-warning" role="status">
          Running low. Once the minutes are gone, new bookings have no video link.
        </p>
      )}
    </section>
  )
}
