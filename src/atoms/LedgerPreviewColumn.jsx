export default function LedgerPreviewColumn({ title, rows = [], emptyText, onClick }) {
  return (
    <div className="ledger-preview-column">
      <div className="ledger-preview-head"><b>{title}</b><button type="button" className="ghost small" onClick={onClick}>전체 보기</button></div>
      {rows.length === 0 ? <p className="empty-state small">{emptyText}</p> : rows.map((row) => (
        <button type="button" className="ledger-preview-row" key={row.id || `${row.date}-${row.amount}-${row.memo}`} onClick={onClick}>
          <span>{row.date}</span><b>{Number(row.amount || row.sales || row.expense || row.cost || 0).toLocaleString()}원</b><small>{row.memo || row.category || row.item}</small>
        </button>
      ))}
    </div>
  );
}
