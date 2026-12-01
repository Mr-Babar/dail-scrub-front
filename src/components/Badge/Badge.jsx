import { ROLES, getRoleLabel } from '../../utils/roles'

export default function Badge({ tone = 'neutral', children }) {
  return <span className={`badge badge--${tone}`}>{children}</span>
}

const ROLE_TONES = {
  [ROLES.COMPANY_ADMIN]: 'purple',
  [ROLES.BRANCH_HEAD]: 'blue',
  [ROLES.EMPLOYEE]: 'neutral',
}

export function RoleBadge({ role }) {
  return <Badge tone={ROLE_TONES[role] ?? 'neutral'}>{getRoleLabel(role)}</Badge>
}

export function StatusBadge({ active, activeLabel = 'Active', inactiveLabel = 'Deactivated' }) {
  return <Badge tone={active ? 'green' : 'red'}>{active ? activeLabel : inactiveLabel}</Badge>
}
