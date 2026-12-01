// Role names must match the backend exactly.
// NOTE: everything in this file is cosmetic (hides buttons/menus).
// The backend is the real authority and enforces every rule again.
export const ROLES = Object.freeze({
  COMPANY_ADMIN: 'company_admin',
  BRANCH_HEAD: 'branch_head',
  EMPLOYEE: 'employee',
})

export const ROLE_LABELS = Object.freeze({
  [ROLES.COMPANY_ADMIN]: 'Company Admin',
  [ROLES.BRANCH_HEAD]: 'Branch Head',
  [ROLES.EMPLOYEE]: 'Employee',
})

export const ROLE_OPTIONS = Object.values(ROLES).map((value) => ({
  value,
  label: ROLE_LABELS[value],
}))

// Which roles can a given role create / edit / deactivate?
const MANAGEABLE_ROLES = Object.freeze({
  [ROLES.COMPANY_ADMIN]: [ROLES.BRANCH_HEAD, ROLES.EMPLOYEE],
  [ROLES.BRANCH_HEAD]: [ROLES.EMPLOYEE],
  [ROLES.EMPLOYEE]: [],
})

export const getRoleLabel = (role) => ROLE_LABELS[role] ?? role

export const getManageableRoles = (actorRole) => MANAGEABLE_ROLES[actorRole] ?? []

export const getManageableRoleOptions = (actorRole) =>
  ROLE_OPTIONS.filter((option) => getManageableRoles(actorRole).includes(option.value))

export const canManageRole = (actorRole, targetRole) =>
  getManageableRoles(actorRole).includes(targetRole)

export const canAccessUsersPage = (role) =>
  role === ROLES.COMPANY_ADMIN || role === ROLES.BRANCH_HEAD

export const canAccessBranchesPage = (role) => role === ROLES.COMPANY_ADMIN
