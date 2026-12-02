import { useMemo } from 'react'
import { useSelector } from 'react-redux'
import { selectUser } from '../features/auth/authSlice'
import { POSITIONS } from '../utils/positions'

// Position is used ONLY for branch scope (Company Admin sees every branch) and
// the position picker in the user form. For "may I do X?" use usePermission().
export function usePosition() {
  const position = useSelector((state) => selectUser(state)?.position ?? null)
  const branchId = useSelector((state) => selectUser(state)?.branch?.id ?? null)
  return useMemo(
    () => ({ position, branchId, isCompanyAdmin: position === POSITIONS.COMPANY_ADMIN }),
    [position, branchId],
  )
}
