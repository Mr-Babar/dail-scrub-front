import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { CheckCircle, Info, X, XCircle } from 'lucide-react'
import { selectToasts, toastRemoved } from '../../features/ui/uiSlice'

const DURATION_MS = { success: 4000, info: 5000, error: 7000 }
const ICONS = { success: CheckCircle, error: XCircle, info: Info }

function ToastItem({ toast }) {
  const dispatch = useDispatch()
  const Icon = ICONS[toast.type] ?? Info

  useEffect(() => {
    const timer = setTimeout(
      () => dispatch(toastRemoved(toast.id)),
      DURATION_MS[toast.type] ?? 5000,
    )
    return () => clearTimeout(timer)
  }, [dispatch, toast.id, toast.type])

  return (
    <div
      className={`toast toast--${toast.type}`}
      role={toast.type === 'error' ? 'alert' : 'status'}
    >
      <Icon className="toast__icon" strokeWidth={2} aria-hidden="true" />
      <p className="toast__message">{toast.message}</p>
      <button
        type="button"
        className="toast__close"
        aria-label="Dismiss notification"
        onClick={() => dispatch(toastRemoved(toast.id))}
      >
        <X strokeWidth={2} aria-hidden="true" />
      </button>
    </div>
  )
}

export default function ToastContainer() {
  const toasts = useSelector(selectToasts)
  return (
    <div className="toast-container" aria-live="polite" aria-label="Notifications">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  )
}
