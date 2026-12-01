import { useMemo } from 'react'
import { useSelector } from 'react-redux'
import { selectUser } from '../features/auth/authSlice'
import { ROLES } from '../utils/roles'

export function useRole() {
  const role = useSelector((state) => selectUser(state)?.role ?? null)
  return useMemo(
    () => ({
      role,
      isCompanyAdmin: role === ROLES.COMPANY_ADMIN,
      isBranchHead: role === ROLES.BRANCH_HEAD,
      isEmployee: role === ROLES.EMPLOYEE,
    }),
    [role],
  )
}
