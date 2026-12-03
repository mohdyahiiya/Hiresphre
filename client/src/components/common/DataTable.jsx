export default function DataTable({ columns, data, emptyText = 'No records found.' }) {
  if (!data || data.length === 0) {
    return (
      <div className="text-center text-muted py-4 border rounded bg-white">
        <i className="bi bi-inbox fs-3 d-block mb-2" />
        <span>{emptyText}</span>
      </div>
    );
  }

  return (
    <div className="table-responsive bg-white rounded border">
      <table className="table table-hover align-middle mb-0">
        <thead className="table-light">
          <tr>
            {columns.map((col) => (
              <th key={col.key} className={col.headerClass || ''}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr key={row._id || idx}>
              {columns.map((col) => (
                <td key={col.key} className={col.cellClass || ''}>
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
