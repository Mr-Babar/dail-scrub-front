import { useEffect } from 'react'
import { useCompany } from '../../queries/useCompany'
import { DEFAULT_LOGO, applyBrandColor, applyFavicon } from '../../utils/brand'

// Default logo (used until the Company Admin uploads one in Company settings).
export const LOGO_SRC = DEFAULT_LOGO

// "Mars BPO" -> ["Mars", "BPO"]: the last word is drawn in the brand colour,
// the same way the Mail Platform writes "Mars Mail".
function splitName(name) {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length < 2) return [name, '']
  return [words.slice(0, -1).join(' '), words[words.length - 1]]
}

// Logo + company name. `variant`: "sidebar" or "auth" (error page).
// `collapsed` (sidebar only) slides the name away, leaving the mark centred.
export default function Brand({ variant = 'sidebar', collapsed = false }) {
  const { name, logoSrc } = useCompany()
  const [lead, accent] = splitName(name)

  if (variant === 'auth') {
    return (
      <div className="auth-card__brand">
        <img src={logoSrc} alt="" className="sidebar__logo" />
        <h1 className="auth-card__title">{name}</h1>
      </div>
    )
  }

  return (
    <div className="sidebar__brand">
      <img src={logoSrc} alt={name || 'Logo'} className="sidebar__logo" />
      <span className="sidebar__name" aria-hidden={collapsed}>
        {lead}
        {accent && (
          <>
            {' '}
            <span className="sidebar__name-accent">{accent}</span>
          </>
        )}
      </span>
    </div>
  )
}

// Browser tab: title + favicon. Whole app: the main (brand) colour.
export function CompanyTitle() {
  const { name, faviconUrl, primaryColor } = useCompany()
  useEffect(() => {
    if (name) document.title = name
  }, [name])
  useEffect(() => {
    applyFavicon(faviconUrl)
  }, [faviconUrl])
  useEffect(() => {
    applyBrandColor(primaryColor)
  }, [primaryColor])
  return null
}
