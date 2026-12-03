import { API_URL } from '../api/client'

// The last brand seen, kept in the browser so the next visit opens with the right
// name / logo / color at once (index.html reads the same key before React starts).
export const BRAND_STORAGE_KEY = 'company-brand'

export function readStoredBrand() {
  try {
    const raw = window.localStorage.getItem(BRAND_STORAGE_KEY)
    return raw ? JSON.parse(raw) : undefined
  } catch {
    return undefined // private mode / blocked storage: just load from the server
  }
}

export function storeBrand(config) {
  try {
    window.localStorage.setItem(BRAND_STORAGE_KEY, JSON.stringify(config))
  } catch {
    // storage not available: nothing to do
  }
}

// "/api/v1/config/logo/?v=1" -> full URL on the API server
export const assetUrl = (path) => (path ? new URL(path, API_URL).toString() : null)

// "Mars BPO" -> "MB", "Dailscrub" -> "DA"
export const initialsOf = (name = '') => {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return ''
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return (words[0][0] + words[1][0]).toUpperCase()
}

// ---- colors: the main color drives the CSS variables of the whole app
const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const toHex = (rgb) => `#${rgb.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('')}`
const mix = (hex, target, amount) => {
  const from = toRgb(hex)
  return toHex(from.map((c, i) => c + (target[i] - c) * amount))
}

export const isHexColor = (value) => /^#[0-9a-fA-F]{6}$/.test(value ?? '')

// Default design colour (index.css --color-brand). Other colours replace the brand tokens.
export const DEFAULT_COLOR = '#3f68eb'
export const DEFAULT_LOGO = '/mars-logo-black.svg'
export const DEFAULT_FAVICON = '/mars-logo-black.svg'
const BRAND_VARS = ['--color-brand', '--color-brand-hover', '--color-brand-soft', '--color-brand-from', '--color-brand-to']

export function applyBrandColor(hex) {
  const root = document.documentElement.style
  if (!isHexColor(hex) || hex.toLowerCase() === DEFAULT_COLOR) {
    BRAND_VARS.forEach((name) => root.removeProperty(name)) // back to the designed colours
    return
  }
  root.setProperty('--color-brand', hex)
  root.setProperty('--color-brand-hover', mix(hex, [0, 0, 0], 0.15))
  root.setProperty('--color-brand-soft', mix(hex, [255, 255, 255], 0.9))
  root.setProperty('--color-brand-from', hex)
  root.setProperty('--color-brand-to', mix(hex, [255, 255, 255], 0.4))
}

export function applyFavicon(url) {
  let link = document.querySelector('link[rel="icon"]')
  if (!link) {
    link = document.createElement('link')
    link.rel = 'icon'
    document.head.appendChild(link)
  }
  link.type = url ? 'image/png' : 'image/svg+xml'
  link.href = url || DEFAULT_FAVICON
}

// Same formula as the server (WCAG): white text on the color must stay readable.
function luminance(hex) {
  return toRgb(hex)
    .map((c) => c / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0)
}
export const contrastWithWhite = (hex) => (isHexColor(hex) ? 1.05 / (luminance(hex) + 0.05) : 0)
export const MIN_CONTRAST = 4.5
