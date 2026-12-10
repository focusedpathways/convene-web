import { useState } from 'react'
import { AuthContext } from './AuthContext.js'

// The token is kept in memory only, so refreshing the page logs the user out.
export default function AuthProvider({ children }) {
  const [token, setToken] = useState(null)

  return <AuthContext value={{ token, setToken }}>{children}</AuthContext>
}
