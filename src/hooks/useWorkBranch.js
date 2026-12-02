import { useSelector } from 'react-redux'
import { selectSelectedBranchId } from '../features/ui/uiSlice'
import { usePosition } from './usePosition'

// A Company Admin works for ONE branch at a time when scrubbing. Defaults to the branch
// chosen in the top bar. Branch Heads / Employees always use their own branch (server side).
export function useWorkBranch(chosen) {
  const { isCompanyAdmin } = usePosition()
  const selected = useSelector(selectSelectedBranchId)
  if (!isCompanyAdmin) return { needsBranch: false, branch: null }
  return { needsBranch: true, branch: chosen || selected || '' }
}
