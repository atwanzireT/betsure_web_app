export default function DataTable({ columns, rows }: { columns: string[]; rows: any[] }) {
  return (
    <div className="card tableWrap responsiveTableWrap">
      <table className="table responsiveTable">
        <thead>
          <tr>{columns.map(c => <th key={c}>{c.replaceAll('_', ' ')}</th>)}</tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td colSpan={columns.length}>No records found.</td></tr>
          ) : rows.map((r, i) => (
            <tr key={r.id || i}>{columns.map(c => <td key={c} data-label={c.replaceAll('_', ' ')}>{String(r[c] ?? '')}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
