import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { selectToasts, toastRemoved } from '../../features/ui/uiSlice'

const DURATION_MS = { success: 4000, info: 5000, error: 7000 }

function ToastItem({ toast }) {
  const dispatch = useDispatch()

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
      <p className="toast__message">{toast.message}</p>
      <button
        type="button"
        className="toast__close"
        aria-label="Dismiss notification"
        onClick={() => dispatch(toastRemoved(toast.id))}
      >
        ×
      </button>
    </div>
  )
}

export default function ToastContainer() {
  const toasts = useSelector(selectToasts)
  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </div>
  )
}
