import './Icon.css'

// Thin line icons drawn in the current text color. Decorative, so hidden from screen readers.
const paths = {
  phone:
    'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
  building: 'M4 21h16M6 21V4h12v17M10 8h.01M14 8h.01M10 12h.01M14 12h.01M10 21v-4h4v4',
  mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
  person: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  share: 'M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2',
  arrow: 'M5 12h14M13 6l6 6-6 6',
}

export default function Icon({ name }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  )
}
