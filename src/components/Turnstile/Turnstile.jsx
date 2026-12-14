import { useEffect, useRef } from 'react'
import './Turnstile.css'

// Cloudflare publishes this site key for testing: it always passes, on any address.
const TEST_SITE_KEY = '1x00000000000000000000AA'
const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY || TEST_SITE_KEY
const SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

let loading

// Loads Cloudflare's script once, however many widgets there are.
function loadScript() {
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = SCRIPT
    script.async = true
    script.onload = () => resolve(window.turnstile)
    script.onerror = () => {
      loading = undefined // Let a later widget try again.
      reject(new Error('The bot check could not be loaded.'))
    }
    document.head.append(script)
  })
  return loading
}

// The bot check. It is usually invisible; Cloudflare only shows something when it is unsure.
// `onToken` gets the proof to send to the server, or '' when it has expired or failed.
export default function Turnstile({ onToken }) {
  const box = useRef(null)

  useEffect(() => {
    let widget
    let current = true
    loadScript()
      .then((turnstile) => {
        if (!current) return
        widget = turnstile.render(box.current, {
          sitekey: SITE_KEY,
          appearance: 'interaction-only',
          callback: onToken,
          'expired-callback': () => onToken(''),
          'error-callback': () => onToken(''),
        })
      })
      .catch(() => onToken(''))
    return () => {
      current = false
      if (widget !== undefined) window.turnstile?.remove(widget)
    }
  }, [onToken])

  return <div className="turnstile" ref={box} />
}
