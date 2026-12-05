// Ticked by default: every feature the user may run today.
export const defaultFeatureSet = (features = []) =>
  new Set(features.filter((f) => f.available && f.allowed).map((f) => f.code))

// Same labels as the backend registry (apps/scrub/registry.py).
export const FEATURE_LABELS = Object.freeze({
  bla: 'BLA Scrub',
  tcpa: 'TCPA Litigator',
  tcpa_blacklist: 'TCPA Blacklist',
  suppression: 'Suppression Check',
  voip: 'VoIP Check',
})

export const featureLabel = (code) => FEATURE_LABELS[code] ?? code

const numberFormat = new Intl.NumberFormat()
export const formatCount = (value) => (value === undefined || value === null ? '—' : numberFormat.format(value))

export function formatBytes(bytes) {
  if (!bytes) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const index = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)))
  return `${(bytes / 1024 ** index).toFixed(index ? 1 : 0)} ${units[index]}`
}
