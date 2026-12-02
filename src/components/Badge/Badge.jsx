import { POSITIONS, getPositionLabel } from '../../utils/positions'

export default function Badge({ tone = 'neutral', children, title }) {
  return (
    <span className={`badge badge--${tone}`} title={title}>
      {children}
    </span>
  )
}

const POSITION_TONES = {
  [POSITIONS.COMPANY_ADMIN]: 'purple',
  [POSITIONS.BRANCH_HEAD]: 'blue',
  [POSITIONS.EMPLOYEE]: 'neutral',
}

export function PositionBadge({ position }) {
  return <Badge tone={POSITION_TONES[position] ?? 'neutral'}>{getPositionLabel(position)}</Badge>
}

export function StatusBadge({ active, activeLabel = 'Active', inactiveLabel = 'Deactivated' }) {
  return <Badge tone={active ? 'green' : 'red'}>{active ? activeLabel : inactiveLabel}</Badge>
}

// A user's roles as small chips: the first `max`, then "+N" (full list in the tooltip).
export function RoleChips({ roles = [], max = 3, emptyLabel = 'No roles' }) {
  if (roles.length === 0) return <span className="text-muted text-small">{emptyLabel}</span>
  const shown = roles.slice(0, max)
  const hidden = roles.slice(max)
  return (
    <span className="chip-list">
      {shown.map((role) => (
        <span key={role.id} className="chip">
          {role.name}
        </span>
      ))}
      {hidden.length > 0 && (
        <span className="chip chip--more" title={hidden.map((role) => role.name).join(', ')}>
          +{hidden.length}
        </span>
      )}
    </span>
  )
}
