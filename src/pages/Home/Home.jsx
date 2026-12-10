import { useEffect, useState } from 'react'
import { getHealth } from '../../api/health.js'
import './Home.css'

export default function Home() {
  const [message, setMessage] = useState('Checking the backend…')

  useEffect(() => {
    const controller = new AbortController()
    getHealth(controller.signal)
      .then((health) => setMessage(`API: ${health.status}, database: ${health.database}`))
      .catch((error) => {
        if (error.name !== 'AbortError') setMessage('Cannot reach the backend.')
      })
    return () => controller.abort()
  }, [])

  return (
    <>
      <h1 className="home-title">Home</h1>
      <p role="status">{message}</p>
    </>
  )
}
