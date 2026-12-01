import Loader from '../Loader/Loader'

// columns: [{key, header, render?(row), className?}]
export default function Table({
  columns,
  rows = [],
  rowKey = 'id',
  loading = false, // first load (no data yet)
  busy = false, // refetching while old data is still shown
  emptyMessage = 'No records found.',
  caption,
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
              <tr key={row[rowKey]}>
                {columns.map((column) => (
                  <td key={column.key} className={column.className}>
                    {column.render ? column.render(row) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
