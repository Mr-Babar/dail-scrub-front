import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../../components/Button/Button'
import Input from '../../components/Input/Input'
import Loader from '../../components/Loader/Loader'
import Page from '../../components/Page/Page'
import { FeatureChecks, ProgressBar, ResultBadge, WorkBranchSelect } from '../../components/Scrub/ScrubParts'
import { useToast } from '../../hooks/useToast'
import {
  useCheckSingle,
  useScrubFeatures,
  useStartScrubJob,
  useUploadScrubFile,
} from '../../queries/useScrub'
import { getErrorMessage, getFieldErrors, normalizeError } from '../../utils/errors'
import { formatDateTime } from '../../utils/formatDate'
import { useWorkBranch } from '../../hooks/useWorkBranch'
import { defaultFeatureSet, featureLabel, formatBytes } from '../../utils/scrub'

const MAX_MB = 100
const ACCEPT = '.csv,.xlsx'

// What each check shows in the single-number result, in this order. Empty values are hidden,
// except the reason ("—" = no reason).
const CHECK_FIELDS = {
  bla: [
    { key: 'reason', label: 'Reason', always: true },
    { key: 'country', label: 'Country' },
  ],
}
const DEFAULT_FIELDS = [{ key: 'reason', label: 'Reason', always: true }] // TCPA: status + reason only
const PAID_SOURCE = { bla: 'BLA API (paid)', tcpa: 'TCPA API (paid)' }

function CheckResult({ code, check }) {
  const fields = CHECK_FIELDS[code] ?? DEFAULT_FIELDS
  return (
    <div className="result__check">
      <h3 className="result__check-title">
        {featureLabel(code)}
        <ResultBadge status={check.status} />
      </h3>
      <dl className="result__list">
        {fields.map(({ key, label, always }) => {
          const value = check[key]
          if (!always && (value === undefined || value === null || value === '')) return null
          return (
            <div key={key}>
              <dt>{label}</dt>
              <dd>{value || '—'}</dd>
            </div>
          )
        })}
        {typeof check.from_database === 'boolean' && (
          <div>
            <dt>Answer from</dt>
            <dd>{check.from_database ? 'Database (free)' : (PAID_SOURCE[code] ?? 'API (paid)')}</dd>
          </div>
        )}
      </dl>
    </div>
  )
}

function guessPhoneColumn(columns) {
  const byName = columns.findIndex((name) => /phone|mobile|number|cell|tel/i.test(name))
  return byName >= 0 ? byName : 0
}

function useFeatureSelection() {
  const { data: features = [], isPending } = useScrubFeatures()
  const [selected, setSelected] = useState(null) // null = not touched yet -> defaults
  const value = selected ?? defaultFeatureSet(features)
  return { features, isPending, value, setValue: setSelected }
}

// ======================================================================= single number
function SingleCheck() {
  const { features, isPending, value, setValue } = useFeatureSelection()
  const [phone, setPhone] = useState('')
  const [contactName, setContactName] = useState('')
  const [chosenBranch, setChosenBranch] = useState('')
  const { needsBranch, branch } = useWorkBranch(chosenBranch)
  const check = useCheckSingle()
  const fieldErrors = check.isError ? getFieldErrors(check.error) : {}
  const errorCode = check.isError ? normalizeError(check.error).code : null
  // TCPA Litigator can search by number, or by name + number (the name goes to TCPA).
  const tcpaTicked = value.has('tcpa')
  const name = contactName.trim()

  const submit = (event) => {
    event.preventDefault()
    check.mutate({
      phone,
      features: [...value],
      ...(needsBranch ? { branch } : {}),
      ...(tcpaTicked && name ? { contact_name: name } : {}),
    })
  }
  const result = check.data?.result

  if (isPending) return <Loader />
  return (
    <div className="scrub-grid">
      <form className="panel form" onSubmit={submit} noValidate>
        <WorkBranchSelect value={branch} onChange={setChosenBranch} error={fieldErrors.branch} />
        <Input
          label="Phone number"
          required
          inputMode="tel"
          autoComplete="off"
          placeholder="(555) 123-4567"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          error={errorCode === 'invalid_phone' ? 'This is not a valid 10-digit number.' : fieldErrors.phone}
          hint="Any format: 5551234567, (555) 123-4567, +1 555 123 4567"
        />
        <FeatureChecks features={features} value={value} onChange={setValue} error={fieldErrors.features} />
        {tcpaTicked && (
          <Input
            label="Contact name (optional)"
            autoComplete="off"
            maxLength={150}
            placeholder="John Smith"
            value={contactName}
            onChange={(event) => setContactName(event.target.value)}
            error={fieldErrors.contact_name}
            hint="TCPA Litigator: leave empty to search by number, or type a name to search by name and number."
          />
        )}
        {check.isError && !['invalid_phone'].includes(errorCode) && !Object.keys(fieldErrors).length && (
          <div className="alert alert--error" role="alert">
            {getErrorMessage(check.error)}
          </div>
        )}
        <Button type="submit" loading={check.isPending} disabled={!phone.trim() || value.size === 0}>
          Check number
        </Button>
      </form>

      <section className="panel" aria-live="polite">
        <h2 className="section-title">Result</h2>
        {!result ? (
          <p className="text-muted">Enter a number and press “Check number”.</p>
        ) : (
          <div className="result">
            <p className="result__phone">{result.phone}</p>
            {result.contact_name && (
              <p className="result__name text-muted">
                Searched with the name <strong>{result.contact_name}</strong>
              </p>
            )}
            <p>
              <ResultBadge status={result.final_status} />
            </p>
            {Object.entries(result.checks ?? {}).map(([code, item]) => (
              <CheckResult key={code} code={code} check={item} />
            ))}
            <p className="text-muted text-small result__checked">
              Checked {formatDateTime(check.data.job.finished_at)}
            </p>
          </div>
        )}
      </section>
    </div>
  )
}

// ======================================================================= file upload
function FileScrub() {
  const navigate = useNavigate()
  const toast = useToast()
  const inputRef = useRef(null)
  const { features, isPending, value, setValue } = useFeatureSelection()
  const [chosenBranch, setChosenBranch] = useState('')
  const { needsBranch, branch } = useWorkBranch(chosenBranch)
  const [progress, setProgress] = useState(0)
  const [chosenColumn, setColumn] = useState(null)
  const [localError, setLocalError] = useState('')
  const upload = useUploadScrubFile()
  const start = useStartScrubJob()
  const uploaded = upload.data
  const uploadErrors = upload.isError ? getFieldErrors(upload.error) : {}
  const startErrors = start.isError ? getFieldErrors(start.error) : {}

  // Until the user picks one: the column whose name looks like phone numbers.
  const column = uploaded ? (chosenColumn ?? guessPhoneColumn(uploaded.columns)) : null

  const chooseFile = (file) => {
    setLocalError('')
    if (!file) return
    const lower = file.name.toLowerCase()
    if (!lower.endsWith('.csv') && !lower.endsWith('.xlsx')) {
      setLocalError('Only .csv and .xlsx files are allowed.')
      return
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      setLocalError(`The file is bigger than ${MAX_MB} MB.`)
      return
    }
    if (needsBranch && !branch) {
      setLocalError('Choose the branch first.')
      return
    }
    setProgress(0)
    start.reset()
    upload.mutate({ file, branch: needsBranch ? branch : undefined, onProgress: setProgress })
  }

  const startJob = () =>
    start.mutate(
      { file: uploaded.id, phone_column: column, features: [...value] },
      {
        onSuccess: (job) => {
          toast.success('Scrub started. You can leave this page; it keeps running.')
          navigate(`/scrub/jobs/${job.id}`)
        },
      },
    )

  const reset = () => {
    upload.reset()
    start.reset()
    setColumn(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  if (isPending) return <Loader />
  return (
    <div className="panel form">
      <WorkBranchSelect value={branch} onChange={setChosenBranch} />
      {!uploaded ? (
        <>
          <label
            className="dropzone"
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault()
              chooseFile(event.dataTransfer.files?.[0])
            }}
          >
            <input
              ref={inputRef}
              type="file"
              accept={ACCEPT}
              className="sr-only"
              disabled={upload.isPending}
              onChange={(event) => chooseFile(event.target.files?.[0])}
            />
            <span className="dropzone__title">Drop a CSV or Excel (.xlsx) file here, or click to choose</span>
            <span className="text-muted text-small">Maximum {MAX_MB} MB</span>
          </label>
          {upload.isPending && <ProgressBar value={progress} label="Upload progress" />}
          {(localError || upload.isError) && (
            <div className="alert alert--error" role="alert">
              {localError || uploadErrors.branch || getErrorMessage(upload.error)}
            </div>
          )}
        </>
      ) : (
        <>
          <div className="file-summary">
            <div>
              <strong>{uploaded.original_name}</strong>
              <span className="text-muted text-small">
                {' '}
                · {formatBytes(uploaded.size_bytes)} · {uploaded.file_type.toUpperCase()}
                {uploaded.branch ? ` · ${uploaded.branch.name}` : ''}
              </span>
            </div>
            <Button variant="ghost" size="sm" onClick={reset} disabled={start.isPending}>
              Choose another file
            </Button>
          </div>

          <div>
            <p className="field__label">Which column has the phone numbers?</p>
            <div className="table-wrap">
              <table className="table table--preview">
                <thead>
                  <tr>
                    {uploaded.columns.map((name, index) => (
                      <th key={index} scope="col" className={index === column ? 'is-selected' : undefined}>
                        <label className="column-pick">
                          <input
                            type="radio"
                            name="phone-column"
                            checked={index === column}
                            onChange={() => setColumn(index)}
                          />
                          {name}
                        </label>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {uploaded.preview.map((row, r) => (
                    <tr key={r}>
                      {uploaded.columns.map((_, c) => (
                        <td key={c} className={c === column ? 'is-selected' : undefined}>
                          {row[c] ?? ''}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {startErrors.phone_column && <p className="field__error">{startErrors.phone_column}</p>}
          </div>

          <FeatureChecks features={features} value={value} onChange={setValue} error={startErrors.features} />
          <p className="text-muted text-small">
            Before checking: empty rows are skipped, numbers are cleaned to 10 digits
            (5551234567), invalid numbers are set aside and duplicates are removed.
          </p>
          {start.isError && !Object.keys(startErrors).length && (
            <div className="alert alert--error" role="alert">
              {getErrorMessage(start.error)}
            </div>
          )}
          <Button onClick={startJob} loading={start.isPending} disabled={column === null || value.size === 0}>
            Start scrub
          </Button>
        </>
      )}
    </div>
  )
}

// ======================================================================= page
const TABS = [
  { key: 'single', label: 'Single number' },
  { key: 'file', label: 'Upload file' },
]

export default function ScrubPage() {
  const [tab, setTab] = useState('single')
  const navigate = useNavigate()
  return (
    <Page
      section="Scrubbing"
      title="Scrub"
      subtitle="Check one number now, or upload a file to check many numbers in the background."
      actions={
        <Button variant="secondary" onClick={() => navigate('/scrub/jobs')}>
          Scrub jobs
        </Button>
      }
    >
      <div className="tabs" role="tablist">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={tab === item.key}
            className={tab === item.key ? 'tabs__tab tabs__tab--active' : 'tabs__tab'}
            onClick={() => setTab(item.key)}
          >
            {item.label}
          </button>
        ))}
      </div>
      {tab === 'single' ? <SingleCheck /> : <FileScrub />}
    </Page>
  )
}
