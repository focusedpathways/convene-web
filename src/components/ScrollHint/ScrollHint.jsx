import { useEffect, useRef, useState } from 'react'
import './ScrollHint.css'

// Less than this much hidden below counts as "nothing more to see", in pixels.
const SLACK = 32

// A small "Scroll for more" pill for a card that scrolls. Put it last inside the scrolling
// element: it takes no room, floats over the bottom edge while there is more below, and goes
// away once the person reaches the end (and on steps that fit without scrolling).
export default function ScrollHint() {
  const marker = useRef(null)
  const [more, setMore] = useState(false)

  useEffect(() => {
    const scroller = marker.current.parentElement
    const update = () =>
      setMore(scroller.scrollTop + scroller.clientHeight < scroller.scrollHeight - SLACK)
    // Measured after layout, and again whenever the card scrolls, resizes or changes steps.
    const frame = requestAnimationFrame(update)
    scroller.addEventListener('scroll', update, { passive: true })
    const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update)
    resize?.observe(scroller)
    const changes = new MutationObserver(update)
    changes.observe(scroller, { childList: true, subtree: true })
    window.addEventListener('resize', update)
    return () => {
      cancelAnimationFrame(frame)
      scroller.removeEventListener('scroll', update)
      resize?.disconnect()
      changes.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [])

  function scrollDown() {
    const scroller = marker.current.parentElement
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    scroller.scrollBy({ top: scroller.clientHeight * 0.8, behavior: calm ? 'auto' : 'smooth' })
  }

  return (
    <div className="scroll-hint" ref={marker}>
      <button
        type="button"
        className={`scroll-hint-pill${more ? ' visible' : ''}`}
        onClick={scrollDown}
        tabIndex={more ? 0 : -1}
        aria-hidden={!more}
      >
        Scroll for more
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
    </div>
  )
}
