import { useCallback, useEffect, useState } from 'react'
import { fetchAvailability, fetchServices } from '../api/schedule.js'

// Loads the services and open times for the scheduling steps. `reload` asks again, for example
// after a time turns out to have just been taken.
export function useScheduleData() {
  const [state, setState] = useState({ status: 'loading' })

  const load = useCallback(() => {
    let current = true
    Promise.all([fetchServices(), fetchAvailability()])
      .then(([services, availability]) => {
        if (current) setState({ status: 'ready', services, availability })
      })
      .catch((error) => {
        if (current) setState({ status: 'failed', error: error.message })
      })
    return () => {
      current = false
    }
  }, [])

  useEffect(() => load(), [load])

  return { ...state, reload: load }
}
