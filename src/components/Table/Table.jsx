import { Fragment } from 'react'
import Loader from '../Loader/Loader'

// columns: [{key, header, render?(row), className?}]
// Optional expandable rows: pass `isExpanded(row)` and `renderExpanded(row)`;
// the expanded content is shown in a full-width row under the normal one.
export default function Table({
  columns,
  rows = [],
  rowKey = 'id',
  loading = false, // first load (no data yet)
  busy = false, // refetching while old data is still shown
  emptyMessage = 'No records found.',
  caption,
  isExpanded,
  renderExpanded,
}) {
  return (
    <div className={busy ? 'table-wrap table-wrap--busy' : 'table-wrap'}>
      <table className="table">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key} scope="col" className={column.className}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={columns.length}>
                <Loader />
              </td>
            </tr>
          ) : rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="table__empty">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <Fragment key={row[rowKey]}>
                <tr>
                  {columns.map((column) => (
                    <td key={column.key} className={column.className}>
                      {column.render ? column.render(row) : row[column.key]}
                    </td>
                  ))}
                </tr>
                {renderExpanded && isExpanded?.(row) && (
                  <tr className="table__expanded">
                    <td colSpan={columns.length}>{renderExpanded(row)}</td>
                  </tr>
                )}
              </Fragment>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
