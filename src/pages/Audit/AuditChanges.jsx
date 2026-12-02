import { getPositionLabel } from '../../utils/positions'

// Shows an audit row's `changes` object as readable text. Never renders HTML:
// every value is converted to a plain string, so audit data cannot inject markup.
const EMPTY = '—'

// Keys whose values are permission codes: shown as names ("BLA Scrub", not scrub.bla).
const PERMISSION_KEYS = new Set(['permission', 'permissions', 'permissions_added', 'permissions_removed'])
// Technical ids that add nothing for a reader (the role name is shown next to them).
const HIDDEN_KEYS = new Set(['role_id'])

function toText(value) {
  if (value === null || value === undefined || value === '') return EMPTY
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  if (Array.isArray(value)) return value.length ? value.map(toText).join(', ') : EMPTY
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

const isFromTo = (value) =>
  value !== null && typeof value === 'object' && !Array.isArray(value) && ('from' in value || 'to' in value)

const humanize = (key) => key.replaceAll('_', ' ').replace(/^\w/, (c) => c.toUpperCase())

export default function AuditChanges({ changes, permissionNames, ip }) {
  const entries = Object.entries(changes ?? {}).filter(([key]) => !HIDDEN_KEYS.has(key))

  const valueText = (key, value) => {
    if (PERMISSION_KEYS.has(key) && permissionNames && value !== null && value !== undefined) {
      const codes = Array.isArray(value) ? value : [value]
      if (codes.length === 0) return EMPTY
      return codes.map((code) => permissionNames.get(code)?.name ?? toText(code)).join(', ')
    }
    if (key === 'position' && typeof value === 'string') return getPositionLabel(value)
    return toText(value)
  }

  return (
    <div className="audit-changes">
      {entries.length === 0 ? (
        <p className="text-muted">No field details were recorded.</p>
      ) : (
        <dl className="audit-changes__list">
          {entries.map(([key, value]) => (
            <div key={key} className="audit-changes__row">
              <dt>{humanize(key)}</dt>
              <dd>
                {isFromTo(value) ? (
                  <>
                    <span className="audit-changes__from">{valueText(key, value.from)}</span>
                    <span aria-hidden="true"> → </span>
                    <span className="sr-only"> changed to </span>
                    <span className="audit-changes__to">{valueText(key, value.to)}</span>
                  </>
                ) : (
                  valueText(key, value)
                )}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {ip && <p className="text-muted audit-changes__ip">IP address: {ip}</p>}
    </div>
  )
}
