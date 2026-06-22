export default function LedgerActionTable({ rows = [], onOpen, onEdit, onDelete }) {
  return (
    <div className="responsive-data-table">
      <div className="data-row data-head"><span>날짜</span><span>항목</span><span>금액</span><span>메모</span><span></span></div>
      {rows.length === 0 ? <div className="empty-management-state">조회 결과가 없습니다.</div> : rows.map((row) => (
        <div className="data-row" key={row.id}>
          <span>{row.date}</span><span>{row.category || row.item || row.memo}</span><span>{Number(row.amount || row.sales || row.expense || row.cost || 0).toLocaleString()}원</span><span>{row.memo}</span>
          <span className="ledger-row-actions"><button className="ghost small" type="button" onClick={() => onOpen?.(row)}>상세</button><button className="ghost small" type="button" onClick={() => onEdit?.(row)}>수정</button><button className="danger" type="button" onClick={() => onDelete?.(row)}>삭제</button></span>
        </div>
      ))}
    </div>
  );
}
