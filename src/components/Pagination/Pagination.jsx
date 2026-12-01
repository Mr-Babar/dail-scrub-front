import Button from '../Button/Button'

export default function Pagination({ page, pageSize, count, onPageChange }) {
  if (!count) return null

  const totalPages = Math.max(1, Math.ceil(count / pageSize))
  const from = (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, count)

  return (
    <nav className="pagination" aria-label="Pagination">
      <p className="pagination__info">
        Showing {from}–{to} of {count}
      </p>
      <div className="pagination__buttons">
        <Button
          variant="secondary"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </Button>
        <span className="pagination__page" aria-current="page">
          Page {page} of {totalPages}
        </span>
        <Button
          variant="secondary"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </nav>
  )
}
