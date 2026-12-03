import { ChevronLeft, ChevronRight } from 'lucide-react'

// Drawn directly under a <Table>, it becomes the table's footer:
// "Showing 21–40 of 72" on the left, page number and square arrows on the right.
export default function Pagination({ page, pageSize, count, onPageChange, noun = 'results' }) {
  if (!count) return null

  const totalPages = Math.max(1, Math.ceil(count / pageSize))
  const from = (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, count)

  return (
    <nav className="pagination" aria-label="Pagination">
      <p className="pagination__info">
        {from === 1 && to === count ? `Showing ${count} of ${count} ${noun}` : `Showing ${from}–${to} of ${count} ${noun}`}
      </p>
      <div className="pagination__buttons">
        <span className="pagination__page" aria-current="page">
          Page {page} of {totalPages}
        </span>
        <button
          type="button"
          className="pagination__arrow"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft aria-hidden="true" />
        </button>
        <button
          type="button"
          className="pagination__arrow"
          aria-label="Next page"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRight aria-hidden="true" />
        </button>
      </div>
    </nav>
  )
}
