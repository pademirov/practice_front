import './Table.scss';

export function TableLink({ children, onClick }) {
  return <button type="button" className="ui-table__link" onClick={onClick}>{children}</button>;
}

export default function Table({
  columns,
  rows,
  rowKey,
  renderRow = row => row,
  compact = false,
  emptyText = 'Записи не найдены',
  label,
}) {
  return (
    <div className={compact ? 'ui-table ui-table--compact' : 'ui-table'}>
      <table aria-label={label}>
        <thead>
          <tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={rowKey ? rowKey(row) : index}>
              {renderRow(row).map((cell, i) => <td key={columns[i]}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p role="status">{emptyText}</p>}
    </div>
  );
}
