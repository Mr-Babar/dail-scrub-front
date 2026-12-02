import { usePosition } from '../../hooks/usePosition'
import { useBranchOptions } from '../../queries/useBranches'
import Badge from '../Badge/Badge'
import Select from '../Select/Select'

// ----------------------------------------------------------------- feature checkboxes
// Only features the user HAS are tickable. Features not built yet show "Coming soon".
// Cosmetic only: the server checks every ticked feature again.
export function FeatureChecks({ features = [], value, onChange, error }) {
  const shown = features.filter((feature) => feature.allowed || !feature.available)
  const toggle = (code) => {
    const next = new Set(value)
    if (next.has(code)) next.delete(code)
    else next.add(code)
    onChange(next)
  }
  return (
    <fieldset className="feature-checks">
      <legend className="field__label">Checks to run</legend>
      <div className="feature-checks__list">
        {shown.map((feature) => {
          const locked = !feature.available || !feature.allowed
          return (
            <label
              key={feature.code}
              className={locked ? 'check-card check-card--locked' : 'check-card'}
            >
              <input
                type="checkbox"
                checked={!locked && value.has(feature.code)}
                disabled={locked}
                onChange={() => toggle(feature.code)}
              />
              <span>
                <span className="check-card__name">{feature.label}</span>
                {!feature.available && <small>Coming soon</small>}
              </span>
            </label>
          )
        })}
      </div>
      {error && (
        <p className="field__error" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  )
}

// ----------------------------------------------------------------- badges
const JOB_TONES = {
  pending: 'neutral',
  cleaning: 'blue',
  processing: 'blue',
  completed: 'green',
  failed: 'red',
  cancelled: 'purple',
}
const JOB_LABELS = {
  pending: 'Waiting',
  cleaning: 'Reading file',
  processing: 'Checking',
  completed: 'Completed',
  failed: 'Failed',
  cancelled: 'Cancelled',
}

export function JobStatusBadge({ status }) {
  return <Badge tone={JOB_TONES[status] ?? 'neutral'}>{JOB_LABELS[status] ?? status}</Badge>
}

const RESULT_TONES = { clean: 'green', flagged: 'red', error: 'purple', not_run: 'neutral', pending: 'neutral' }
const RESULT_LABELS = { clean: 'Good', flagged: 'Bad', error: 'Error', not_run: 'Not run', pending: 'Pending' }

export function ResultBadge({ status }) {
  return <Badge tone={RESULT_TONES[status] ?? 'neutral'}>{RESULT_LABELS[status] ?? status}</Badge>
}

// ----------------------------------------------------------------- progress
export function ProgressBar({ value, label }) {
  const percent = Math.max(0, Math.min(100, Math.round(value ?? 0)))
  return (
    <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label={label}>
      <div className="progress__bar" style={{ width: `${percent}%` }} />
      <span className="progress__text">{percent}%</span>
    </div>
  )
}

// ----------------------------------------------------------------- branch (Company Admin)
// Picker shown only to a Company Admin (see hooks/useWorkBranch.js).
export function WorkBranchSelect({ value, onChange, error }) {
  const { isCompanyAdmin } = usePosition()
  const { data: branches = [] } = useBranchOptions({ enabled: isCompanyAdmin })
  if (!isCompanyAdmin) return null
  const options = branches
    .filter((branch) => branch.is_active)
    .map((branch) => ({ value: branch.id, label: branch.name }))
  return (
    <Select
      label="Branch"
      required
      placeholder="Choose the branch this work is for"
      options={options}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      error={error}
    />
  )
}
