import { useDispatch, useSelector } from 'react-redux'
import { branchSelected, selectSelectedBranchId } from '../../features/ui/uiSlice'
import { usePosition } from '../../hooks/usePosition'
import { useBranchOptions } from '../../queries/useBranches'
import Select from '../Select/Select'

// Company Admin only: choose which branch the lists show ("All branches" = no filter).
export default function BranchSwitcher() {
  const { isCompanyAdmin } = usePosition()
  const dispatch = useDispatch()
  const selectedBranchId = useSelector(selectSelectedBranchId)
  const { data: branches = [], isPending } = useBranchOptions({ enabled: isCompanyAdmin })

  if (!isCompanyAdmin) return null

  const options = branches.map((branch) => ({
    value: branch.id,
    label: branch.is_active ? branch.name : `${branch.name} (inactive)`,
  }))

  return (
    <div className="branch-switcher">
      <Select
        aria-label="Branch"
        placeholder="All branches"
        options={options}
        value={selectedBranchId ?? ''}
        disabled={isPending}
        onChange={(event) => dispatch(branchSelected(event.target.value))}
      />
    </div>
  )
}
