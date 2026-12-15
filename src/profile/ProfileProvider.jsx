import { useEffect, useMemo, useState } from 'react'
import { fetchProfile } from '../api/profile.js'
import { profile as standard } from '../data/profile.js'
import { nameOf, ProfileContext } from './ProfileContext.js'

// Loads the card's person once. Until it arrives (or if it cannot be reached) the standard
// profile shows, so the card is never empty. setProfile updates every screen after a save.
export default function ProfileProvider({ children }) {
  const [profile, setProfile] = useState(standard)

  useEffect(() => {
    let current = true
    fetchProfile()
      .then((found) => current && setProfile(found))
      .catch(() => {})
    return () => {
      current = false
    }
  }, [])

  const value = useMemo(() => ({ profile, fullName: nameOf(profile), setProfile }), [profile])
  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>
}
