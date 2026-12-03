const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || '?'

// A stable colour per person (same name -> same colour on every visit).
const COLOURS = [
  'linear-gradient(135deg, var(--color-brand-from), var(--color-brand-to))', // follows the brand colour
  '#0ea5e9',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#8b5cf6',
  '#ec4899',
  '#14b8a6',
  '#6366f1',
]

const colourFor = (name = '') => {
  let hash = 0
  for (let index = 0; index < name.length; index += 1) {
    hash = (hash * 31 + name.charCodeAt(index)) | 0
  }
  return COLOURS[Math.abs(hash) % COLOURS.length]
}

// size: sm (32px) | md (36px) | lg (40px, default) | xl (80px)
export default function Avatar({ name, size = 'lg' }) {
  return (
    <span className={`avatar avatar--${size}`} style={{ background: colourFor(name) }} aria-hidden="true">
      {getInitials(name)}
    </span>
  )
}
