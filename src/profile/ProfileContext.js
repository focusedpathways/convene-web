import { createContext, useContext } from 'react'
import { profile as standard } from '../data/profile.js'

export const nameOf = ({ firstName, lastName, suffix }) =>
  `${firstName} ${lastName}${suffix ? `, ${suffix}` : ''}`

// Without a provider (small tests, stories) the standard profile is used.
export const ProfileContext = createContext({
  profile: standard,
  fullName: nameOf(standard),
  setProfile: () => {},
})

export const useProfile = () => useContext(ProfileContext)
