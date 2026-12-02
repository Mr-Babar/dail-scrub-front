// A user's POSITION is fixed (3 values) and must match the backend exactly.
// Position decides only WHERE someone works (branch scope) and WHO is above whom.
// WHAT someone may do comes from their roles -> permissions (utils/permissions.js).
// Everything here is cosmetic: the backend enforces every rule again.
export const POSITIONS = Object.freeze({
  COMPANY_ADMIN: 'company_admin',
  BRANCH_HEAD: 'branch_head',
  EMPLOYEE: 'employee',
})

export const POSITION_LABELS = Object.freeze({
  [POSITIONS.COMPANY_ADMIN]: 'Company Admin',
  [POSITIONS.BRANCH_HEAD]: 'Branch Head',
  [POSITIONS.EMPLOYEE]: 'Employee',
})

// Plural labels, used in sentences like "Not allowed for Employees".
export const POSITION_PLURALS = Object.freeze({
  [POSITIONS.COMPANY_ADMIN]: 'Company Admins',
  [POSITIONS.BRANCH_HEAD]: 'Branch Heads',
  [POSITIONS.EMPLOYEE]: 'Employees',
})

export const POSITION_OPTIONS = Object.values(POSITIONS).map((value) => ({
  value,
  label: POSITION_LABELS[value],
}))

// Roles are always made for Branch Heads or Employees (never Company Admins).
export const ROLE_POSITION_OPTIONS = [POSITIONS.BRANCH_HEAD, POSITIONS.EMPLOYEE].map((value) => ({
  value,
  label: POSITION_LABELS[value],
}))

// Hierarchy: which positions someone may give in the user form (server re-checks).
const ASSIGNABLE_POSITIONS = Object.freeze({
  [POSITIONS.COMPANY_ADMIN]: [POSITIONS.BRANCH_HEAD, POSITIONS.EMPLOYEE],
  [POSITIONS.BRANCH_HEAD]: [POSITIONS.EMPLOYEE],
  [POSITIONS.EMPLOYEE]: [],
})

export const getPositionLabel = (position) => POSITION_LABELS[position] ?? position
export const getPositionPlural = (position) => POSITION_PLURALS[position] ?? position

export const getAssignablePositionOptions = (actorPosition) =>
  POSITION_OPTIONS.filter((option) =>
    (ASSIGNABLE_POSITIONS[actorPosition] ?? []).includes(option.value),
  )
