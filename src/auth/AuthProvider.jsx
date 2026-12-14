import { useState } from 'react'
import { AuthContext } from './AuthContext.js'

// The token is kept in memory only, so refreshing the page logs the user out.
// `isOwner` says the account is the business owner's, who sees every booking.
export default function AuthProvider({ children }) {
  const [session, setSession] = useState({ token: null, isOwner: false })

  const signIn = (token, isOwner = false) => setSession({ token, isOwner })
  const signOut = () => setSession({ token: null, isOwner: false })

  return <AuthContext value={{ ...session, signIn, signOut }}>{children}</AuthContext>
}
