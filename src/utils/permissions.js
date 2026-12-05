// Permission codes must match the backend catalog (apps/rbac/catalog.py).
// Everything here is cosmetic: the backend checks every request again.
export const PERMISSIONS = Object.freeze({
  USERS_VIEW: 'users.view',
  USERS_CREATE: 'users.create',
  USERS_UPDATE: 'users.update',
  USERS_DEACTIVATE: 'users.deactivate',
  ROLES_VIEW: 'roles.view',
  ROLES_MANAGE: 'roles.manage',
  ROLES_ASSIGN: 'roles.assign',
  BRANCHES_VIEW: 'branches.view',
  BRANCHES_MANAGE: 'branches.manage',
  AUDIT_VIEW: 'audit.view',
  SCRUB_BLA: 'scrub.bla',
  SCRUB_TCPA: 'scrub.tcpa',
  SCRUB_TCPA_BLACKLIST: 'scrub.tcpa_blacklist',
  SCRUB_SUPPRESSION: 'scrub.suppression',
  SCRUB_VOIP: 'scrub.voip',
  SCRUB_JOBS_VIEW: 'scrub.jobs.view',
  SCRUB_JOBS_DOWNLOAD: 'scrub.jobs.download',
  BLA_BANK_VIEW: 'bla.bank.view',
  BLA_BANK_DOWNLOAD: 'bla.bank.download',
  BLA_USAGE_VIEW: 'bla.usage.view',
  COMPANY_MANAGE: 'company.manage',
})

// Scrub feature permissions (one per checkbox). Having ANY of them opens the Scrub page.
export const SCRUB_FEATURE_PERMISSIONS = Object.freeze([
  PERMISSIONS.SCRUB_BLA,
  PERMISSIONS.SCRUB_TCPA,
  PERMISSIONS.SCRUB_TCPA_BLACKLIST,
  PERMISSIONS.SCRUB_SUPPRESSION,
  PERMISSIONS.SCRUB_VOIP,
])

// Scrub jobs page: anyone who can scrub sees their OWN jobs; scrub.jobs.view = whole branch.
export const SCRUB_JOBS_ACCESS = Object.freeze([...SCRUB_FEATURE_PERMISSIONS, PERMISSIONS.SCRUB_JOBS_VIEW])

export const CATEGORY_LABELS = Object.freeze({
  users: 'Users',
  access: 'Roles & access',
  branches: 'Branches',
  audit: 'Audit',
  feature: 'Scrub features',
  scrub: 'Scrub jobs',
  bla: 'BLA Data Bank & API usage',
  company: 'Company',
})

const CATEGORY_ORDER = ['users', 'access', 'branches', 'audit', 'feature', 'scrub', 'bla', 'company']

export const getCategoryLabel = (category) => CATEGORY_LABELS[category] ?? category

// [{category, label, permissions: [...]}] in a stable, readable order.
// Keeps the catalog's own order inside each group (the server sorts it).
export function groupByCategory(permissions = []) {
  const groups = new Map()
  for (const permission of permissions) {
    if (!groups.has(permission.category)) groups.set(permission.category, [])
    groups.get(permission.category).push(permission)
  }
  const rank = (category) => {
    const index = CATEGORY_ORDER.indexOf(category)
    return index === -1 ? CATEGORY_ORDER.length : index
  }
  return [...groups.entries()]
    .sort(([a], [b]) => rank(a) - rank(b))
    .map(([category, items]) => ({ category, label: getCategoryLabel(category), permissions: items }))
}

// "BLA Scrub, VoIP Check" from codes, using the catalog (Map code -> permission).
export const permissionNames = (codes, catalogByCode) =>
  codes.map((code) => catalogByCode?.get(code)?.name ?? code).join(', ')

// Labels for every action the audit log can contain. Old actions stay listed
// because history rows written before custom roles still exist.
export const AUDIT_ACTION_LABELS = Object.freeze({
  'user.created': 'User created',
  'user.updated': 'User updated',
  'user.activated': 'User activated',
  'user.deactivated': 'User deactivated',
  'user.password_changed': 'Password changed',
  'branch.created': 'Branch created',
  'branch.updated': 'Branch updated',
  'role.created': 'Role created',
  'role.updated': 'Role updated',
  'role.deleted': 'Role deleted',
  'role.assigned': 'Role given',
  'role.unassigned': 'Role taken away',
  'role.permission_auto_removed': 'Permission removed automatically',
  'scrub.job_started': 'Scrub job started',
  'scrub.job_cancelled': 'Scrub job cancelled',
  'scrub.result_downloaded': 'Scrub result downloaded',
  'bla.bank_exported': 'Data Bank exported',
  'company.settings_updated': 'Company settings changed',
  'permission.granted': 'Feature given (old)',
  'permission.revoked': 'Feature removed (old)',
  'role_permission.granted': 'Role permission added (old)',
  'role_permission.revoked': 'Role permission removed (old)',
})

export const AUDIT_ACTION_OPTIONS = Object.entries(AUDIT_ACTION_LABELS).map(([value, label]) => ({
  value,
  label,
}))

export const getAuditActionLabel = (action) => AUDIT_ACTION_LABELS[action] ?? action
