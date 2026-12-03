import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Building2, Check, ChevronDown } from 'lucide-react'
import { branchSelected, selectSelectedBranchId } from '../../features/ui/uiSlice'
import { useAuth } from '../../hooks/useAuth'
import { usePosition } from '../../hooks/usePosition'
import { useBranchOptions } from '../../queries/useBranches'
import { useCompany } from '../../queries/useCompany'

function CardBody({ title, subtitle, interactive, open }) {
  return (
    <>
      <span className="workspace__icon" aria-hidden="true">
        <Building2 strokeWidth={1.75} />
      </span>
      <span className="workspace__text">
        <span className="workspace__title">{title}</span>
        <span className="workspace__sub">{subtitle}</span>
      </span>
      {interactive && (
        <ChevronDown
          className={open ? 'workspace__chevron workspace__chevron--open' : 'workspace__chevron'}
          aria-hidden="true"
        />
      )}
    </>
  )
}

/**
 * The workspace card at the top-left of the top bar. For a Company Admin it
 * is the branch switcher ("All branches" = no filter); for everyone else it
 * simply names the workspace they work in.
 */
export default function BranchSwitcher() {
  const { isCompanyAdmin } = usePosition()
  const { user } = useAuth()
  const { name: companyName } = useCompany()
  const dispatch = useDispatch()
  const selectedBranchId = useSelector(selectSelectedBranchId)
  const { data: branches = [], isPending } = useBranchOptions({ enabled: isCompanyAdmin })
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const close = (event) => {
      if (event.type === 'keydown' ? event.key === 'Escape' : !ref.current?.contains(event.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  const workspace = companyName || 'Workspace'

  if (!isCompanyAdmin) {
    return (
      <div className="workspace">
        <div className="workspace__card">
          <CardBody title={workspace} subtitle={user?.branch?.name ?? 'Workspace'} />
        </div>
      </div>
    )
  }

  // Ids may come back as numbers while the store keeps what the user picked.
  const current = branches.find((branch) => String(branch.id) === String(selectedBranchId ?? ''))
  const options = [
    { id: '', name: 'All branches' },
    ...branches.map((branch) => ({
      id: branch.id,
      name: branch.is_active ? branch.name : `${branch.name} (inactive)`,
    })),
  ]
  const choose = (id) => {
    dispatch(branchSelected(id))
    setOpen(false)
  }

  return (
    <div className="workspace" ref={ref}>
      <button
        type="button"
        className="workspace__card"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Branch"
        disabled={isPending}
        onClick={() => setOpen((value) => !value)}
      >
        <CardBody
          interactive
          open={open}
          title={current ? current.name : workspace}
          subtitle={current ? workspace : 'All branches'}
        />
      </button>
      {open && (
        <div className="workspace__menu">
          <p className="workspace__menu-title">Switch branch</p>
          <ul role="listbox" aria-label="Branch" className="workspace__options thin-scrollbar">
            {options.map((option) => {
              const selected = String(option.id) === String(selectedBranchId ?? '')
              return (
                <li key={option.id || 'all'}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    className="workspace__option"
                    onClick={() => choose(option.id)}
                  >
                    <span>{option.name}</span>
                    {selected && <Check aria-hidden="true" />}
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}
