import Badge from '../../components/Badge/Badge'
import Button from '../../components/Button/Button'
import { ProgressBar } from '../../components/Scrub/ScrubParts'
import { useToast } from '../../hooks/useToast'
import { useBankExports, useExportDownload } from '../../queries/useBla'
import { getErrorMessage } from '../../utils/errors'
import { formatDateTime } from '../../utils/formatDate'
import { formatBytes, formatCount } from '../../utils/scrub'

const STATE = {
  pending: { tone: 'neutral', label: 'Waiting' },
  running: { tone: 'blue', label: 'Preparing' },
  completed: { tone: 'green', label: 'Ready' },
  failed: { tone: 'red', label: 'Failed' },
  expired: { tone: 'neutral', label: 'Removed' },
}
const STATUS_LABEL = { clean: 'Good', flagged: 'Bad' }

function describe(item) {
  const parts = [item.branch ? item.branch.name : 'Whole company']
  parts.push(item.status ? `${STATUS_LABEL[item.status]} only` : 'Good + Bad')
  if (item.area_codes.length) {
    const shown = item.area_codes.slice(0, 5).join(', ')
    parts.push(`Area ${shown}${item.area_codes.length > 5 ? ` +${item.area_codes.length - 5}` : ''}`)
  }
  return parts.join(' · ')
}

// "My exports": Data Bank files being prepared in the background, and ready ones.
export default function ExportsPanel() {
  const toast = useToast()
  const { data, isPending } = useBankExports()
  const download = useExportDownload()
  const items = data?.results ?? []

  if (isPending || items.length === 0) return null

  return (
    <section className="panel exports">
      <h2 className="section-title">My exports</h2>
      <p className="text-muted text-small">
        Files are prepared in the background — you can leave this page. Ready files are kept for 7 days.
      </p>
      <ul className="exports__list">
        {items.map((item) => {
          const state = STATE[item.state] ?? STATE.pending
          const active = item.state === 'pending' || item.state === 'running'
          return (
            <li key={item.id} className="exports__item">
              <div className="exports__info">
                <div className="exports__title">
                  <Badge tone={state.tone}>{state.label}</Badge>
                  <span>{describe(item)}</span>
                </div>
                <div className="text-muted text-small">
                  {formatDateTime(item.created_at)}
                  {item.state === 'completed' &&
                    ` · ${formatCount(item.written_rows)} numbers · ${formatBytes(item.size_bytes)} · until ${formatDateTime(item.expires_at)}`}
                  {active && ` · ${formatCount(item.written_rows)} of ~${formatCount(item.total_rows)} numbers`}
                </div>
                {active && <ProgressBar value={item.progress} label="Export progress" />}
                {item.error_message && <p className="field__error">{item.error_message}</p>}
              </div>
              {item.state === 'completed' && (
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={download.isPending}
                  onClick={() =>
                    download.mutate(item.id, { onError: (err) => toast.error(getErrorMessage(err)) })
                  }
                >
                  Download
                </Button>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
